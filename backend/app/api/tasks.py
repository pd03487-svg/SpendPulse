import asyncio
import uuid
import json
import logging
from typing import Dict, List, Any, Optional
from fastapi import APIRouter, HTTPException, WebSocket, WebSocketDisconnect, BackgroundTasks, Response
from pydantic import BaseModel

from app.models.schemas import (
    TaskCreateRequest,
    TaskState,
    TaskStatus,
    ApprovalStatus,
    ScoringWeights
)
from app.agent.orchestrator import AgentOrchestrator
from app.config import settings

logger = logging.getLogger("smartcart.tasks_api")

router = APIRouter(prefix="/api/tasks", tags=["tasks"])

tasks_db: Dict[str, TaskState] = {}
orchestrators_db: Dict[str, AgentOrchestrator] = {}
active_connections: Dict[str, List[WebSocket]] = {}


class ApprovalDecisionPayload(BaseModel):
    request_id: str
    approved: bool
    feedback: Optional[str] = None


@router.post("", response_model=TaskState)
async def create_task(req: TaskCreateRequest, bg: BackgroundTasks):
    """Launch a new autonomous SmartCart AI shopping research task."""
    task_id = f"task_{uuid.uuid4().hex[:10]}"
    
    weights = req.scoring_weights or ScoringWeights(
        requirement_match=settings.weight_requirement_match,
        value_price=settings.weight_value_price,
        technical_specs=settings.weight_technical_specs,
        review_signal=settings.weight_review_signal,
        availability=settings.weight_availability
    )

    state = TaskState(
        id=task_id,
        goal=req.goal,
        template_id=req.template_id or "smart_shopping",
        safety_level=req.safety_level,
        max_steps=req.max_steps,
        multi_agent_mode=req.multi_agent_mode,
        llm_provider=req.llm_provider or "heuristic",
        llm_model=req.llm_model or "default",
        scoring_weights=weights,
        permitted_sources=req.permitted_sources or settings.default_sources
    )
    
    tasks_db[task_id] = state
    orchestrator = AgentOrchestrator(state)
    orchestrators_db[task_id] = orchestrator

    # Attach WebSocket broadcaster
    async def _ws_broadcaster(event_payload: Dict[str, Any]):
        if task_id in active_connections:
            dead_conns = []
            for ws in active_connections[task_id]:
                try:
                    await ws.send_json(event_payload)
                except Exception:
                    dead_conns.append(ws)
            for d in dead_conns:
                if d in active_connections[task_id]:
                    active_connections[task_id].remove(d)

    orchestrator.add_listener(_ws_broadcaster)

    # Run orchestrator in background task
    asyncio.create_task(orchestrator.run())

    return state


@router.get("", response_model=List[TaskState])
async def list_tasks():
    """List all shopping tasks ordered newest first."""
    all_tasks = list(tasks_db.values())
    all_tasks.sort(key=lambda t: t.created_at, reverse=True)
    return all_tasks


@router.get("/{task_id}", response_model=TaskState)
async def get_task(task_id: str):
    """Retrieve full task state by ID."""
    if task_id not in tasks_db:
        raise HTTPException(status_code=404, detail="Task not found")
    return tasks_db[task_id]


@router.post("/{task_id}/stop")
async def stop_task(task_id: str):
    """Stop/pause a running task."""
    if task_id in orchestrators_db:
        orchestrators_db[task_id].stop()
        return {"status": "stopping_requested"}
    elif task_id in tasks_db:
        tasks_db[task_id].status = TaskStatus.PAUSED
        return {"status": "paused"}
    raise HTTPException(status_code=404, detail="Task not found")


@router.post("/{task_id}/approval")
async def handle_approval(task_id: str, payload: ApprovalDecisionPayload):
    """Submit human approval/rejection decision."""
    if task_id not in orchestrators_db:
        raise HTTPException(status_code=404, detail="Task orchestrator not found")
    
    orch = orchestrators_db[task_id]
    await orch.handle_approval(payload.request_id, payload.approved, payload.feedback)
    return {"status": "decision_recorded"}


@router.delete("/{task_id}")
async def delete_task(task_id: str):
    """Delete a task and cleanup its resources."""
    if task_id in orchestrators_db:
        orchestrators_db[task_id].stop()
        del orchestrators_db[task_id]
    if task_id in tasks_db:
        del tasks_db[task_id]
    return {"deleted": True}


@router.websocket("/{task_id}/ws")
async def task_websocket(websocket: WebSocket, task_id: str):
    """Real-time bidirectional WebSocket stream for live agent telemetry."""
    await websocket.accept()
    
    if task_id not in active_connections:
        active_connections[task_id] = []
    active_connections[task_id].append(websocket)

    # Send initial snapshot immediately
    if task_id in tasks_db:
        state = tasks_db[task_id]
        await websocket.send_json({
            "event": "initial_snapshot",
            "task_id": task_id,
            "data": state.model_dump()
        })

    try:
        while True:
            data_text = await websocket.receive_text()
            try:
                msg = json.loads(data_text)
                action = msg.get("action")
                if action == "stop":
                    if task_id in orchestrators_db:
                        orchestrators_db[task_id].stop()
                elif action == "approval":
                    req_id = msg.get("request_id")
                    approved = msg.get("approved", False)
                    fb = msg.get("feedback")
                    if task_id in orchestrators_db and req_id:
                        await orchestrators_db[task_id].handle_approval(req_id, approved, fb)
            except Exception as e:
                logger.warning(f"Error handling WS message: {e}")
    except WebSocketDisconnect:
        if task_id in active_connections and websocket in active_connections[task_id]:
            active_connections[task_id].remove(websocket)

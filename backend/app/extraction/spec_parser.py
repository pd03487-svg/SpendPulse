from typing import Dict, List, Any
from app.models.schemas import ProductSpec


class SpecParser:
    """
    Spec Parser & Categorizer:
    Structures unstructured key-values into well-defined ProductSpec categories.
    """
    
    @staticmethod
    def categorize_specs(specs_dict: Dict[str, str]) -> List[ProductSpec]:
        structured = []
        for key, val in specs_dict.items():
            k_low = key.lower()
            category = "General"
            is_key = False
            
            if any(w in k_low for w in ["cpu", "processor", "chipset", "core"]):
                category = "Performance"
                is_key = True
            elif any(w in k_low for w in ["ram", "memory"]):
                category = "Memory"
                is_key = True
            elif any(w in k_low for w in ["storage", "ssd", "hdd", "nvme", "drive"]):
                category = "Storage"
                is_key = True
            elif any(w in k_low for w in ["gpu", "graphics", "video", "rtx", "gtx", "radeon"]):
                category = "Graphics"
                is_key = True
            elif any(w in k_low for w in ["display", "screen", "panel", "resolution", "refresh"]):
                category = "Display"
                is_key = True
            elif any(w in k_low for w in ["battery", "charging", "watt", "backup"]):
                category = "Battery"
                is_key = True
            elif any(w in k_low for w in ["port", "usb", "thunderbolt", "hdmi", "wifi", "bluetooth"]):
                category = "Connectivity"
            elif any(w in k_low for w in ["os", "operating system", "windows", "macos", "linux"]):
                category = "Software"
            elif any(w in k_low for w in ["weight", "dimension", "chassis", "material", "build"]):
                category = "Build"

            structured.append(ProductSpec(
                category=category,
                name=key.strip(),
                value=str(val).strip(),
                raw_value=str(val).strip(),
                is_key_spec=is_key
            ))
            
        return structured


spec_parser = SpecParser()

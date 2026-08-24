import re
from typing import Dict, Any, Tuple, Optional


class UnitNormalizer:
    """
    Step 9 — Data Normalization:
    Standardizes units (RAM in GB, Storage in GB/TB, CPU clock speed, screen size in inches,
    weight in kg, and currencies like INR, USD, EUR).
    """

    @staticmethod
    def normalize_price(price_str: str, target_currency: str = "INR") -> Tuple[float, str, str]:
        """
        Extract numeric price value, currency symbol, and formatted string.
        Returns: (numeric_price, currency_code, formatted_price)
        """
        if not price_str:
            return (0.0, target_currency, f"₹0")

        clean = str(price_str).strip()
        
        # Detect currency
        currency = "INR"
        symbol = "₹"
        if "$" in clean or "USD" in clean:
            currency = "USD"
            symbol = "$"
        elif "€" in clean or "EUR" in clean:
            currency = "EUR"
            symbol = "€"
        elif "£" in clean or "GBP" in clean:
            currency = "GBP"
            symbol = "£"
        
        # Extract digits
        numeric_match = re.search(r'([0-9]+(?:,[0-9]+)*(?:\.[0-9]+)?)', clean)
        if numeric_match:
            raw_num = numeric_match.group(1).replace(",", "")
            try:
                num_val = float(raw_num)
                # Formatter
                if currency == "INR":
                    formatted = f"₹{int(num_val):,}" if num_val.is_integer() else f"₹{num_val:,.2f}"
                else:
                    formatted = f"{symbol}{num_val:,.2f}"
                return (num_val, currency, formatted)
            except ValueError:
                pass

        return (0.0, currency, f"{symbol}0")

    @staticmethod
    def normalize_ram(raw_ram: str) -> Tuple[int, str]:
        """
        Extract RAM in integer GB and standardized string (e.g. 16, '16 GB DDR5').
        """
        if not raw_ram:
            return (8, "8 GB RAM")

        m = re.search(r'([0-9]+)\s*(?:gb|gigabyte)', raw_ram, re.IGNORECASE)
        if m:
            gb = int(m.group(1))
            tech = "DDR5" if "ddr5" in raw_ram.lower() else ("LPDDR5X" if "lpddr5" in raw_ram.lower() else "DDR4")
            return (gb, f"{gb} GB {tech}")

        return (8, "8 GB RAM")

    @staticmethod
    def normalize_storage(raw_storage: str) -> Tuple[int, str]:
        """
        Extract storage capacity in integer GB and standardized string.
        (e.g. 1024, '1 TB PCIe NVMe SSD').
        """
        if not raw_storage:
            return (512, "512 GB SSD")

        # 1 TB or 2 TB
        tb_m = re.search(r'([0-9]+)\s*(?:tb|terabyte)', raw_storage, re.IGNORECASE)
        if tb_m:
            tb = int(tb_m.group(1))
            return (tb * 1024, f"{tb} TB PCIe Gen4 NVMe SSD")

        # GB
        gb_m = re.search(r'([0-9]+)\s*(?:gb|gigabyte)', raw_storage, re.IGNORECASE)
        if gb_m:
            gb = int(gb_m.group(1))
            return (gb, f"{gb} GB NVMe SSD")

        return (512, "512 GB SSD")

    @staticmethod
    def normalize_display(raw_display: str) -> str:
        """Standardize display specifications."""
        if not raw_display:
            return "15.6-inch FHD (1920x1080) IPS"
        
        m_inch = re.search(r'([0-9]+(?:\.[0-9]+)?)\s*(?:["\']|inch|-inch)', raw_display, re.IGNORECASE)
        size = f"{m_inch.group(1)}-inch" if m_inch else "15.6-inch"
        
        panel = "OLED" if "oled" in raw_display.lower() else ("IPS" if "ips" in raw_display.lower() else "IPS-level")
        refresh = "120Hz" if "120" in raw_display else ("144Hz" if "144" in raw_display else ("165Hz" if "165" in raw_display else "60Hz"))
        
        return f"{size} FHD {panel} ({refresh})"


normalizer = UnitNormalizer()

"""Wano theme sample: Python."""

from __future__ import annotations

from dataclasses import dataclass
from typing import Iterable, Optional
import re

MAX_ITEMS = 8
GREETING = f"Welcome to {'Wano'}"


@dataclass
class Item:
    name: str
    qty: int = 1
    active: bool = True


def filter_active(items: Iterable[Item]) -> list[Item]:
    # Keep only active rows
    return [item for item in items if item.active and item.qty > 0]


def find_by_pattern(items: Iterable[Item], pattern: str) -> Optional[Item]:
    rx = re.compile(pattern, re.IGNORECASE)
    for item in items:
        if rx.search(item.name):
            return item
    return None


class Inventory:
    def __init__(self, items: list[Item]) -> None:
        self._items = items

    def total(self) -> int:
        return sum(i.qty for i in self._items)

    def report(self) -> str:
        names = ", ".join(i.name for i in filter_active(self._items))
        return f"{GREETING}: {names} ({self.total()})"


if __name__ == "__main__":
    stock = Inventory(
        [
            Item("Lantern", 3),
            Item("Inkstone", 1),
            Item("Sakura seal", 0, active=False),
        ]
    )
    print(stock.report())
    match = find_by_pattern(stock._items, r"^lan")
    assert match is not None

from datetime import datetime
from collections import defaultdict

from database import get_connection, init_db

init_db()


def _load_expenses(user_id: int) -> list:
    """Read all expenses of one user as a list of dicts."""

    with get_connection() as conn:
        rows = conn.execute(
            "SELECT id, amount, category, description, date "
            "FROM expenses WHERE user_id = ? ORDER BY id",
            (user_id,),
        ).fetchall()

    return [dict(row) for row in rows]


def add_expense(user_id: int, amount: float, category: str, description: str) -> dict:
    """Add a new expense for the given user."""

    if amount <= 0:
        return {"success": False, "error": "Amount must be greater than zero."}

    description = description.strip()
    if not description:
        description = category

    date = datetime.now().strftime("%Y-%m-%d")

    with get_connection() as conn:
        cursor = conn.execute(
            "INSERT INTO expenses (user_id, amount, category, description, date) "
            "VALUES (?, ?, ?, ?, ?)",
            (user_id, amount, category, description, date),
        )
        new_id = cursor.lastrowid

    expense = {
        "id": new_id,
        "amount": amount,
        "category": category,
        "description": description,
        "date": date,
    }

    return {
        "success": True,
        "message": "Expense added successfully.",
        "expense": expense,
    }


def get_expenses(user_id: int) -> dict:
    """Retrieve all expenses of the user."""

    return {"success": True, "data": _load_expenses(user_id)}


def calculate_total(user_id: int) -> dict:
    """Calculate the total amount of the user's expenses."""

    expenses = _load_expenses(user_id)
    total = sum(expense["amount"] for expense in expenses)

    return {"success": True, "data": {"total": total, "count": len(expenses)}}


def get_expenses_by_category(user_id: int, category: str) -> dict:
    """Get the user's expenses belonging to a specific category."""

    expenses = _load_expenses(user_id)

    filtered_expenses = [
        expense for expense in expenses
        if expense["category"].lower() == category.lower()
    ]

    return {"success": True, "data": filtered_expenses}


def get_expenses_by_date(user_id: int, start_date: str, end_date: str) -> dict:
    """Get the user's expenses between start_date and end_date (inclusive)."""

    try:
        start = datetime.strptime(start_date, "%Y-%m-%d")
        end = datetime.strptime(end_date, "%Y-%m-%d")
    except ValueError:
        return {
            "success": False,
            "error": "Dates must be in YYYY-MM-DD format, for example 2026-10-16."
        }

    if start > end:
        return {
            "success": False,
            "error": "start_date must not be after end_date."
        }

    expenses = _load_expenses(user_id)
    filtered_expenses = []

    for expense in expenses:
        expense_date = datetime.strptime(expense["date"], "%Y-%m-%d")

        if start <= expense_date <= end:
            filtered_expenses.append(expense)

    return {"success": True, "data": filtered_expenses}


def delete_expense(user_id: int, expense_id: int) -> dict:
    """Delete one of the user's expenses by its ID."""

    with get_connection() as conn:
        cursor = conn.execute(
            "DELETE FROM expenses WHERE id = ? AND user_id = ?",
            (expense_id, user_id),
        )
        deleted = cursor.rowcount

    if deleted == 0:
        return {
            "success": False,
            "error": f"No expense found with ID {expense_id}."
        }

    return {
        "success": True,
        "data": {
            "message": f"Expense with ID {expense_id} deleted successfully."
        }
    }


def get_dashboard_stats(user_id: int) -> dict:
    """Calculate dashboard statistics for one user."""

    expenses = _load_expenses(user_id)

    # Total expenses
    total = sum(expense["amount"] for expense in expenses)

    # Total transactions
    count = len(expenses)

    # Average expense
    average = total / count if count > 0 else 0

    # Category breakdown
    category_totals = {}

    for expense in expenses:
        category = expense["category"]

        category_totals[category] = (
            category_totals.get(category, 0) + expense["amount"]
        )

    # Top spending category
    top_category = (
        max(category_totals, key=category_totals.get)
        if category_totals else None
    )

    # Monthly breakdown - last 6 months
    current_date = datetime.now()

    monthly_totals = defaultdict(float)

    for i in range(5, -1, -1):
        month_date = current_date.replace(day=1)

        month_number = month_date.month - i
        year = month_date.year

        while month_number <= 0:
            month_number += 12
            year -= 1

        month_key = f"{year}-{month_number:02d}"
        monthly_totals[month_key] = 0.0

    for expense in expenses:
        expense_date = datetime.strptime(
            expense["date"], "%Y-%m-%d"
        )

        month_key = expense_date.strftime("%Y-%m")

        if month_key in monthly_totals:
            monthly_totals[month_key] += expense["amount"]

    return {
        "success": True,
        "data": {
            "total_expenses": total,
            "total_transactions": count,
            "average_expense": average,
            "top_category": top_category,
            "category_breakdown": category_totals,
            "monthly_breakdown": dict(monthly_totals),
        },
    }
from datetime import datetime
from collections import defaultdict

from database import get_connection


def _load_expenses(user_id: int) -> list:
    """Read all expenses of one user."""

    with get_connection() as conn:
        rows = conn.execute(
            """
            SELECT id, amount, category, description, date
            FROM expenses
            WHERE user_id = %s
            ORDER BY id
            """,
            (user_id,),
        ).fetchall()

    return [dict(row) for row in rows]


def add_expense(user_id: int, amount: float, category: str, description: str) -> dict:
    """Add a new expense."""

    if amount <= 0:
        return {"success": False, "error": "Amount must be greater than zero."}

    description = description.strip()

    if not description:
        description = category

    date = datetime.now().strftime("%Y-%m-%d")

    with get_connection() as conn:
        cursor = conn.execute(
            """
            INSERT INTO expenses
            (user_id, amount, category, description, date)
            VALUES (%s, %s, %s, %s, %s)
            RETURNING id
            """,
            (user_id, amount, category, description, date),
        )

        new_id = cursor.fetchone()["id"]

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
    """Calculate total expenses."""

    expenses = _load_expenses(user_id)
    total = sum(expense["amount"] for expense in expenses)

    return {
        "success": True,
        "data": {
            "total": total,
            "count": len(expenses)
        }
    }


def get_expenses_by_category(user_id: int, category: str) -> dict:
    """Get expenses by category."""

    expenses = _load_expenses(user_id)

    filtered_expenses = [
        expense for expense in expenses
        if expense["category"].lower() == category.lower()
    ]

    return {"success": True, "data": filtered_expenses}


def get_expenses_by_date(user_id: int, start_date: str, end_date: str) -> dict:
    """Get expenses between two dates."""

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
    """Delete one expense belonging to the user."""

    with get_connection() as conn:
        cursor = conn.execute(
            """
            DELETE FROM expenses
            WHERE id = %s AND user_id = %s
            """,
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
    """Calculate dashboard statistics."""

    expenses = _load_expenses(user_id)

    total = sum(expense["amount"] for expense in expenses)
    count = len(expenses)

    average = total / count if count > 0 else 0

    category_totals = {}

    for expense in expenses:
        category = expense["category"]

        category_totals[category] = (
            category_totals.get(category, 0) + expense["amount"]
        )

    top_category = (
        max(category_totals, key=category_totals.get)
        if category_totals else None
    )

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
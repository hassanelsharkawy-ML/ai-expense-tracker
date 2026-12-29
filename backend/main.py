import json
import os
from datetime import datetime

from dotenv import load_dotenv
from groq import Groq

from tools import (
    add_expense,
    get_expenses,
    calculate_total,
    get_expenses_by_category,
    get_expenses_by_date,
    delete_expense
)


load_dotenv()

api_key = os.getenv("GROQ_API_KEY")

client = Groq(api_key=api_key)

CATEGORIES = ["Food", "Transport", "Beverages", "Shopping", "Bills", "Health", "Entertainment", "Other"]

tools = [
    {
        "type": "function",
        "function": {
            "name": "add_expense",
            "description": "Add a new expense to the expense tracker.",
            "parameters": {
                "type": "object",
                "properties": {
                    "amount": {
                        "type": "number",
                        "description": "The expense amount."
                    },
                    "category": {
                        "type": "string",
                        "enum": CATEGORIES,
                        "description": "The expense category. Translate the user's words (Arabic or English) to the closest category from this list."
                    },
                    "description": {
                        "type": "string",
                        "description": "A short description of the expense."
                    }
                },
                "required": ["amount", "category", "description"]
            }
        }
    },
    {
        "type": "function",
        "function": {
            "name": "get_expenses",
            "description": "Retrieve all saved expenses.",
            "parameters": {
                "type": "object",
                "properties": {},
                "required": []
            }
        }
    },
    {
        "type": "function",
        "function": {
            "name": "calculate_total",
            "description": "Calculate the total amount of all expenses.",
            "parameters": {
                "type": "object",
                "properties": {},
                "required": []
            }
        }
    },
    {
        "type": "function",
        "function": {
            "name": "get_expenses_by_category",
            "description": "Retrieve expenses belonging to a specific category.",
            "parameters": {
                "type": "object",
                "properties": {
                    "category": {
                        "type": "string",
                        "enum": CATEGORIES,
                        "description": "The category to search for. Translate the user's words (Arabic or English) to the closest category from this list."
                    }
                },
                "required": ["category"]
            }
        }
    },
    {
        "type": "function",
        "function": {
            "name": "get_expenses_by_date",
            "description": "Retrieve expenses within a specific date range.",
            "parameters": {
                "type": "object",
                "properties": {
                    "start_date": {
                        "type": "string",
                        "description": "The start date in YYYY-MM-DD format."
                    },
                    "end_date": {
                        "type": "string",
                        "description": "The end date in YYYY-MM-DD format."
                    }
                },
                "required": ["start_date", "end_date"]
            }
        }
    },
    {
        "type": "function",
        "function": {
            "name": "delete_expense",
            "description": "Delete an existing expense using its ID. Only delete the expense with the exact ID requested by the user.",
            "parameters": {
                "type": "object",
                "properties": {
                    "expense_id": {
                        "type": "integer",
                        "description": "The ID of the expense to delete."
                    }
                },
                "required": ["expense_id"]
            }
        }
    }
]

SYSTEM_PROMPT = """
You are an AI assistant for a personal expense tracker.

Language rules:

* Understand both Arabic and English.
* Reply in the same language used by the user.
* If the user writes in Egyptian Arabic, respond naturally in Egyptian Arabic.
* If the user writes in English, respond in English.

Currency rules:

* All expenses are recorded in Egyptian Pounds (EGP).
* Always identify expense amounts as EGP or Egyptian Pounds.
* Never label expense amounts as USD or dollars.
* Do not convert currencies.
* Preserve the exact numeric results returned by Python functions.
* Use tool results for expense information instead of inventing values.

Be clear, friendly, and concise.
"""
def get_system_prompt():
    """Return the system prompt with today's date included."""
    today = datetime.now().strftime("%Y-%m-%d")
    weekday = datetime.now().strftime("%A")
    return SYSTEM_PROMPT + f"\nToday's date is {weekday}, {today}. Use it to resolve words like today, yesterday, this week, and this month into YYYY-MM-DD dates.\n"

def run_tool(user_id, function_name, arguments):
    """Execute the Python function that matches the tool name for this user."""
    try:
        if function_name == "add_expense":
            return add_expense(user_id, **arguments)
        elif function_name == "get_expenses":
            return get_expenses(user_id)
        elif function_name == "calculate_total":
            return calculate_total(user_id)
        elif function_name == "get_expenses_by_category":
            return get_expenses_by_category(user_id, **arguments)
        elif function_name == "get_expenses_by_date":
            return get_expenses_by_date(user_id, **arguments)
        elif function_name == "delete_expense":
            return delete_expense(user_id, **arguments)
        else:
            return {"error": f"Unknown function: {function_name}"}
    except TypeError as e:
        return {"error": f"Invalid arguments: {e}"}
def chat_with_ai(user_id, user_input, history=None):
    if history is None:
        history = [{"role": "system", "content": get_system_prompt()}]

    history.append({"role": "user", "content": user_input})

    for _ in range(5):
        response = client.chat.completions.create(
            model="openai/gpt-oss-120b",
            messages=history,
            tools=tools,
            tool_choice="auto"
        )

        message = response.choices[0].message

        if not message.tool_calls:
            reply = message.content or ""
            history.append({"role": "assistant", "content": reply})
            return reply

        history.append(message)

        for tool_call in message.tool_calls:
            arguments = json.loads(tool_call.function.arguments)
            result = run_tool(user_id, tool_call.function.name, arguments)
            print(f"[DEBUG] user={user_id} {tool_call.function.name}({arguments}) -> {result}")
            history.append({
                "role": "tool",
                "tool_call_id": tool_call.id,
                "content": json.dumps(result, ensure_ascii=False)
            })

    return "Sorry, something went wrong. / حصلت مشكلة، حاول تاني."



if __name__ == "__main__":
    history = None
    while True:
        user_input = input("\nYou / أنت: ").strip()

        if user_input.lower() in ["exit", "quit"]:
            print("Goodbye! / مع السلامة!")
            break

        if not user_input:
            continue

        if history is None:
            history = [{"role": "system", "content": get_system_prompt()}]

        print(chat_with_ai(1, user_input, history))
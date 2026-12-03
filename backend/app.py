from flask import Flask, jsonify, request
import json
from datetime import datetime
import uuid
from flask_cors import CORS
#jsonify() converts Python data into a JSON HTTP response.
#request gives us access to incoming HTTP request data.

#Creates the flask application
app = Flask(__name__)
CORS(app)

# with open("expenses.json", "r") as file:
#     expenses = json.load(file)

# for expense in expenses:
#     if "id" not in expense:
#         expense["id"] = str(uuid.uuid4())

# with open("expenses.json", "w") as file:
#     json.dump(expenses, file, indent=4)

#Reusable functions to load data and save data
def load_expense() :
    with open("expenses.json", "r") as file :
        return json.load(file)

def save_expenses(expenses) :
    with open("expenses.json", "w") as file :
        json.dump(expenses, file, indent=4)
    

#Defines the URL Endpoint
#Function executed when endpoint is accessed
@app.route("/")
def home() :
    return "Welcome to Personal Expense Tracker API"

#Get all expenses
@app.route("/api/expenses", methods=["GET"]) 
def get_expenses() :
    expenses = load_expense()
    return jsonify(expenses)

#Get a single expense with id
@app.route("/api/expenses/<expense_id>", methods=["GET"])
def get_single_expense(expense_id) :
    expenses = load_expense()

    for expense in expenses:
        if expense["id"] == expense_id:
            return jsonify(expense), 200
    return jsonify({"message" : "Expense not found"}), 404

#Get summary of expenses
@app.route("/api/expenses/summary/monthly", methods=["GET"])
def monthly_summary() :
    expenses = load_expense()

    monthly_expenses = {}

    for expense in expenses:
        date_obj = datetime.strptime(expense["date"], "%d-%m-%Y")
        month = date_obj.month
        year = date_obj.year

        key = f"{month:02d}-{year}"

        if key in monthly_expenses :
            monthly_expenses[key] += expense["value"]
        else :
            monthly_expenses[key] = expense["value"]

    summary = []

    for month, total in sorted(monthly_expenses.items()) :
        summary.append({"month" : month, "total" : total})

    return jsonify({"monthly_summary" : summary}), 200

#Add a expense
@app.route("/api/expenses", methods=["POST"])
def add_expenses() :
    data = request.json

    if not data or not all(key in data for key in ["name", "value", "date"]) :
        return jsonify({"message" : "All fields are required"}), 400

    name = data["name"]
    value = data["value"]
    date = data["date"]

    if not isinstance(name, str) or not name.strip() :
        return jsonify({"message" : "Invalid Expense Name"}), 400

     # Validate amount
    if isinstance(value, bool) or not isinstance(value, (int, float)) or value <= 0:
        return jsonify({"message": "Amount must be a positive number"}), 400

    # Validate date
    try:
        datetime.strptime(date, "%d-%m-%Y")
    except (ValueError, TypeError):
        return jsonify({"message": "Date must be in DD-MM-YYYY format"}), 400

    data["id"] = str(uuid.uuid4())

    expenses = load_expense()
    expenses.append(data)
    save_expenses(expenses)

    return jsonify({
        "message" : "Expense Saved Successfully",
        "expense" : data
    }), 201

#Delete a expense by id
@app.route("/api/expenses/<expense_id>", methods=["DELETE"])
def delete_expense(expense_id) :
    expenses = load_expense()

    updated_expenses = [
        expense for expense in expenses
        if expense.get("id") != expense_id
    ]

    if len(updated_expenses) == len(expenses) :
        return jsonify({"message" : "Expense not found"}), 404

    save_expenses(updated_expenses)

    return jsonify({"message" : "Expense Deleted Successfully"}), 200

#Update a expense with its id
@app.route("/api/expenses/<expense_id>", methods=["PUT"])
def update_expense(expense_id) :
    data = request.json

    if not data or not all(key in data for key in ["name", "value", "date"]) :
        return jsonify({"message" : "All fields are required"}), 400

    name = data["name"]
    value = data["value"]
    date = data["date"]

    if not isinstance(name, str) or not name.strip() :
        return jsonify({"message" : "Invalid expense name"}), 400
    
    if isinstance(value, bool) or not isinstance(value, (int, float)) or value <= 0:
        return jsonify({"message" : "Amount must be a positive number"}), 400

    try :
        datetime.strptime(date, "%d-%m-%Y")
    except (ValueError, TypeError) :
        return jsonify({"message" : "Date must be in DD-MM-YYYY format"}), 400

    expenses = load_expense()

    for expense in expenses:
        if expense["id"] == expense_id:
            expense["name"] = name
            expense["value"] = value
            expense["date"] = date

            save_expenses(expenses)
            return jsonify({"message" : "Expense updated successfully", "expense" : expense}), 200

    return jsonify({"message" : "Expense not found"}), 404

if __name__ == "__main__" :
    app.run(debug=True) #Starts the development server
    #debug=True enables debugging and automatic reload
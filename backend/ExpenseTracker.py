from datetime import datetime
import json

expenses = []

try :
    with open("expenses.json", "r") as file :
        expenses = json.load(file)
except FileNotFoundError:
    print("File Not Found")

def save_expenses() :
    with open("expenses.json", "w") as file :
        json.dump(expenses, file, indent=4)

while True:
    print("\n===== PERSONAL EXPENSE TRACKER =====")
    print("1. Add Expense")
    print("2. Delete Expense")
    print("3. Show Expenses")
    print("4. Total Expense")
    print("5. Monthly Expense")
    print("6. Exit")

    try:
        choice = int(input("Enter your choice: "))

        match choice:

            case 1:
                name = input("Enter expense name: ")

                try:
                    value = float(input("Enter expense value: "))

                    if value <= 0:
                        print("Amount must be greater than zero.")
                        continue

                    date = input("Enter date (DD-MM-YYYY): ")
                    datetime.strptime(date, "%d-%m-%Y")

                    expenses.append({
                        "name": name,
                        "value": value,
                        "date": date
                    })

                    save_expenses()
                    print("Expense Added Successfully!")

                except ValueError:
                    print("Invalid amount or date!")

            case 2:
                name = input("Enter expense name to delete: ")

                matches = [
                    (i, item) for i, item in enumerate(expenses)
                    if item["name"].lower() == name.lower()
                ]

                if not matches:
                    print("Expense Not Found")

                elif len(matches) == 1:
                    index, item = matches[0]
                    expenses.pop(index)
                    save_expenses()
                    print("Expense Deleted:", item["name"])

                else:
                    print("Multiple expenses found:")
                    for index, item in matches:
                        print(
                            f"{index + 1}. {item['name']} - "
                            f"₹{item['value']} ({item['date']})"
                        )

                    try:
                        selected = int(input("Enter expense number: "))

                        if 1 <= selected <= len(matches):
                            index, item = matches[selected - 1]
                            expenses.pop(index)
                            save_expenses()
                            print("Expense Deleted Successfully!")
                        else:
                            print("Invalid selection")

                    except ValueError:
                        print("Please enter a valid number.")

            case 3:
                if not expenses:
                    print("No Expenses Found")
                else:
                    print("\n===== ALL EXPENSES =====")

                    for i, item in enumerate(expenses, start=1):
                        print(
                            f"{i}. {item['name']} - "
                            f"₹{item['value']:.2f} "
                            f"(Date: {item['date']})"
                        )

            case 4:
                total = sum(item["value"] for item in expenses)
                print(f"Total Expense: ₹{total:.2f}")

            case 5:
                try:
                    month = int(input("Enter month (1-12): "))
                    year = int(input("Enter year: "))

                    if not 1 <= month <= 12:
                        print("Invalid Month")
                        continue

                    monthly_total = 0
                    found = False

                    print("\n===== MONTHLY EXPENSE REPORT =====")

                    for item in expenses:
                        date_obj = datetime.strptime(
                            item["date"], "%d-%m-%Y"
                        )

                        if (date_obj.month == month and
                                date_obj.year == year):

                            monthly_total += item["value"]
                            found = True

                            print(
                                f"{item['name']} - "
                                f"₹{item['value']:.2f} "
                                f"(Date: {item['date']})"
                            )

                    if found:
                        print(f"\nMonthly Total: ₹{monthly_total:.2f}")
                    else:
                        print("No Expenses Found for this Month")
                        print("Monthly Total: ₹0.00")

                except ValueError:
                    print("Invalid Month or Year")

            case 6:
                print("Exiting Expense Tracker...")
                break

            case _:
                print("Invalid Choice")

    except ValueError:
        print("Please enter a valid menu option.")
import matplotlib.pyplot as plt
import json
from datetime import datetime

# expenses_name = ["Grocery", "Rent", "Society Bill", "Electricity Bill"]
# expenses_amount = [8000, 12000, 1064, 2000]

# plt.pie(expenses_amount, labels=expenses_name, autopct="%1.1f%%", startangle=20, shadow=True)
# plt.title("Expense Distribution")
# plt.show()

#Pie Chart
with open("expenses.json", "r") as file :
    expenses = json.load(file)

names = [person["name"] for person in expenses]
values = [person["value"] for person in expenses]

plt.pie(values, labels=names, autopct="%1.1f%%")
plt.title("Expense Distribution")
plt.show()

#Bar chart
monthly_expense = {}
for item in expenses :
    date_obj = datetime.strptime(item["date"], "%d-%m-%Y")
    month = date_obj.month
    year = date_obj.year

    key = f"{month:02d}-{year}"

    if key in monthly_expense:
        monthly_expense[key] += item["value"]
    else:
        monthly_expense[key] = item["value"]
print(monthly_expense)

months = list(monthly_expense.keys())
amounts = list(monthly_expense.values())

bars = plt.bar(months, amounts)
plt.title("Monthly Expense Comparison")
plt.xlabel("Month")
plt.ylabel("Total Expenses")
plt.bar_label(bars, padding=3)
plt.show()

#Line Chart
month = sorted(monthly_expense.keys(), key = lambda date : datetime.strptime(date, "%m-%Y"))
amount = [monthly_expense[m] for m in month]

plt.plot(month, amount, marker='o')
plt.title("Monthly Expense Comparison")
plt.xlabel("Month")
plt.ylabel("Total Expenses")
plt.grid(True)
plt.show()
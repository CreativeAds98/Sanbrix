from datetime import date, timedelta
import calendar

def calculate_due_date(task, year, month):
    today = date.today()

    if task.frequency == "DAILY":
        return today

    if task.frequency == "WEEKLY":
        # Find upcoming Saturday
        days_ahead = 5 - today.weekday()
        if days_ahead < 0:
            days_ahead += 7
        return today + timedelta(days=days_ahead)

    if task.frequency == "MONTHLY":
        day = task.default_due_day or 25
        last_day = calendar.monthrange(year, month)[1]
        return date(year, month, min(day, last_day))

    if task.frequency == "YEARLY":
        # Example: September 30
        return date(year, 9, 30)

    return today
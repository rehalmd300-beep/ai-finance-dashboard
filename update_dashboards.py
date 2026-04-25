import os

files = [
    'components/dashboards/EmployeeDashboard.js',
    'components/dashboards/StudentDashboard.js',
    'components/dashboards/FreelancerDashboard.js',
    'components/dashboards/HomemakerDashboard.js',
    'components/dashboards/OtherDashboard.js'
]

replacements = {
    "{t('dash.income_details') || 'Monthly Income'}": "{t('dash.monthly_income')}",
    "{t('dash.monthly_expenses') || 'Monthly Expenses'}": "{t('dash.monthly_expense')}",
    "{loadingIncome ? t('dash.adding') || 'Adding…' : t('dash.add_income') || 'Add Income'}": "{loadingIncome ? t('dash.adding') : t('dash.add_income')}",
    "{loadingExpense ? t('dash.adding') || 'Adding…' : t('dash.add_expense') || 'Add Expense'}": "{loadingExpense ? t('dash.adding') : t('dash.add_expense')}",
    "{t('dash.income_category') || 'Category'}": "{t('dash.income_category')}",
    "{t('dash.expense_category') || 'Category'}": "{t('dash.expense_category')}",
    "{t('dash.amount') || 'Amount'}": "{t('dash.amount')}",
    "{t('dash.description') || 'Description'}": "{t('dash.description')}",
    "{t('dash.date') || 'Date'}": "{t('dash.date')}",
    "{t('dash.records_for') || 'Records for'}": "{t('dash.records_for')}",
    "{t('dash.no_transactions') || 'No transactions this month.'}": "{t('dash.no_transactions')}",
    "{t('dash.delete') || 'Delete'}": "{t('dash.delete')}"
}

for f in files:
    if os.path.exists(f):
        with open(f, 'r', encoding='utf-8') as file:
            content = file.read()
        
        for old, new in replacements.items():
            content = content.replace(old, new)
            
        with open(f, 'w', encoding='utf-8') as file:
            file.write(content)
        print(f'Updated {f}')

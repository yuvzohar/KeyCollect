with open('src/App.tsx', 'r') as f:
    content = f.read()

content = content.replace('className={``', 'className={`')
content = content.replace('``}', '`}')

with open('src/App.tsx', 'w') as f:
    f.write(content)

print('Fixed double backticks!')

import re

# Read the Login.js file
with open('solarterrain-frontend/src/pages/Login.js', 'r') as f:
    content = f.read()

# Replace the navigation from '/prediction' to '/'
content = re.sub(r"navigate\('/prediction'\);", "navigate('/');", content)

# Write back to file
with open('solarterrain-frontend/src/pages/Login.js', 'w') as f:
    f.write(content)

print('Login redirect fixed - now navigates to map page after login')

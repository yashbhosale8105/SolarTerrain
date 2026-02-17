import re

# Read the file
with open('solarterrain-frontend/src/pages/Prediction.js', 'r') as f:
    content = f.read()

# Replace the message
content = re.sub(r'No prediction data available\. Please go back and select a location\.',
                'Please select a location on the map to view predictions.', content)

# Write back to file
with open('solarterrain-frontend/src/pages/Prediction.js', 'w') as f:
    f.write(content)


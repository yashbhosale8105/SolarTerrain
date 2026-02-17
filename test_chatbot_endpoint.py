import requests
import json

def test_chatbot_endpoint():
    """Test the chatbot endpoint to see if it responds correctly"""

    test_messages = [
        "hello",
        "help",
        "what is solar energy",
        "installation cost",
        "unknown message"
    ]

    for message in test_messages:
        try:
            response = requests.post(
                "http://localhost:8000/chatbot",
                json={"message": message},
                headers={"Content-Type": "application/json"}
            )

            print(f"Message: '{message}'")
            print(f"Status: {response.status_code}")

            if response.status_code == 200:
                data = response.json()
                print(f"Response: {data.get('response', 'No response')}")
                print("✅ Success!")
            else:
                print(f"❌ Error: {response.text}")

            print("-" * 50)

        except requests.exceptions.ConnectionError:
            print("❌ Cannot connect to server. Make sure it's running on port 8000")
            break
        except Exception as e:
            print(f"❌ Error: {e}")
            break

if __name__ == "__main__":
    test_chatbot_endpoint()

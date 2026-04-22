import requests

url = "http://127.0.0.1:8000/api/auth/login"
data = {
    "username": "manager@project.com",
    "password": "password123"
}

try:
    response = requests.post(url, data=data)
    print(f"Status: {response.status_code}")
    print(f"Response: {response.json()}")
except Exception as e:
    print(f"Error: {e}")

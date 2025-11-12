from http.server import BaseHTTPRequestHandler
import requests
import json
import base64
import os

class Handler(BaseHTTPRequestHandler):
    
    def do_OPTIONS(self):
        self.send_response(200)
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        self.end_headers()
    
    def do_POST(self):
        try:
            content_length = int(self.headers['Content-Length'])
            post_data = self.rfile.read(content_length)
            data = json.loads(post_data)
            
            # Get API key from environment variable
            api_key = os.environ.get('REMOVE_BG_API_KEY')
            if not api_key:
                self.send_error(500, 'Remove.bg API key not configured')
                return
            
            if 'image' not in data:
                self.send_error(400, 'No image data provided')
                return
            
            # Decode base64 image
            image_data = base64.b64decode(data['image'].split(',')[1])
            
            # Call Remove.bg API
            response = requests.post(
                'https://api.remove.bg/v1.0/removebg',
                files={'image_file': image_data},
                data={'size': 'auto'},
                headers={'X-Api-Key': api_key},
            )
            
            if response.status_code == requests.codes.ok:
                # Convert response to base64
                result_base64 = base64.b64encode(response.content).decode('utf-8')
                
                self.send_response(200)
                self.send_header('Content-Type', 'application/json')
                self.send_header('Access-Control-Allow-Origin', '*')
                self.end_headers()
                
                response_data = {
                    'success': True,
                    'image': f'data:image/png;base64,{result_base64}'
                }
                self.wfile.write(json.dumps(response_data).encode('utf-8'))
            else:
                self.send_response(response.status_code)
                self.send_header('Content-Type', 'application/json')
                self.send_header('Access-Control-Allow-Origin', '*')
                self.end_headers()
                
                error_data = {
                    'success': False,
                    'error': f'Remove.bg API error: {response.status_code}',
                    'message': response.text
                }
                self.wfile.write(json.dumps(error_data).encode('utf-8'))
                
        except Exception as e:
            self.send_error(500, f'Internal server error: {str(e)}')
    
    def do_GET(self):
        self.send_response(200)
        self.send_header('Content-Type', 'application/json')
        self.send_header('Access-Control-Allow-Origin', '*')
        self.end_headers()
        self.wfile.write(json.dumps({
            'message': 'Image Background Remover API is running',
            'status': 'active'
        }).encode('utf-8'))
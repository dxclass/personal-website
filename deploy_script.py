#!/usr/bin/env python3
"""
宝塔面板文件上传脚本
通过模拟浏览器操作上传前端文件到服务器
"""

import requests
import json
import time
import sys

# 宝塔面板信息
BT_URL = "http://39.105.93.166:8888"
USERNAME = "a862cc57"
PASSWORD = "4d8530d8b24c"

def login():
    """登录宝塔面板"""
    session = requests.Session()
    
    # 获取登录token
    login_url = f"{BT_URL}/login"
    try:
        r = session.get(login_url, timeout=10)
        print(f"Login page status: {r.status_code}")
        
        # 尝试直接提交登录表单
        login_data = {
            "username": USERNAME,
            "password": PASSWORD,
            "code": "",
            "token": ""
        }
        
        r = session.post(f"{BT_URL}/login", data=login_data, timeout=10)
        print(f"Login response: {r.status_code}")
        print(f"Response text: {r.text[:200]}")
        
        if r.status_code == 200 and '"status":true' in r.text:
            print("Login successful!")
            return session
        else:
            print("Login failed")
            return None
            
    except Exception as e:
        print(f"Error during login: {e}")
        return None

def upload_file(session, local_path, remote_path):
    """上传文件到宝塔面板"""
    try:
        # 宝塔文件上传API
        upload_url = f"{BT_URL}/files?action=upload"
        
        with open(local_path, 'rb') as f:
            files = {'file': f}
            data = {'path': remote_path}
            
            r = session.post(upload_url, files=files, data=data, timeout=60)
            print(f"Upload response: {r.status_code}")
            print(f"Response: {r.text[:200]}")
            
            return r.status_code == 200
            
    except Exception as e:
        print(f"Error uploading file: {e}")
        return False

def main():
    print("Starting deployment...")
    
    # 登录
    session = login()
    if not session:
        print("Failed to login")
        return
    
    # 上传前端zip文件
    local_zip = "/sessions/6a2a7b3c496b3486128f51cf/workspace/frontend.zip"
    remote_path = "/www/wwwroot/39.105.93.166"
    
    print(f"Uploading {local_zip} to {remote_path}...")
    if upload_file(session, local_zip, remote_path):
        print("Upload successful!")
    else:
        print("Upload failed")

if __name__ == "__main__":
    main()

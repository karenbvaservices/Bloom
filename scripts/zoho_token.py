#!/usr/bin/env python3
"""Turn a Zoho Self Client code into the refresh token Bloom needs. Run on your own computer."""
import getpass, json, urllib.parse, urllib.request

client_id = input("Client ID: ").strip()
client_secret = getpass.getpass("Client Secret (hidden): ").strip()
code = getpass.getpass("Generated code (hidden): ").strip()
body = urllib.parse.urlencode({"grant_type": "authorization_code", "client_id": client_id,
                               "client_secret": client_secret, "code": code}).encode()
with urllib.request.urlopen("https://accounts.zoho.com/oauth/v2/token", body) as r:
    reply = json.load(r)
if "refresh_token" in reply:
    print("\nPaste this into Vercel as ZOHO_REFRESH_TOKEN. Do not share it or commit it:\n")
    print(reply["refresh_token"])
else:
    print("Zoho refused:", reply.get("error", "unknown error"), "- generate a new code and run again.")

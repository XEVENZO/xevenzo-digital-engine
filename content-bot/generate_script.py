import os
import datetime
import requests

GROQ_API_KEY = os.environ["GROQ_API_KEY"].strip()
TODAY = datetime.datetime.utcnow().strftime("%Y-%m-%d")

PROMPT = """
നീ ഒരു വിദഗ്ദ്ധ മലയാളം Instagram Reels സ്ക്രിപ്റ്റ് റൈറ്ററാണ്.
വിഷയം: വിദ്യാർത്ഥികൾക്കും യുവാക്കൾക്കും സമയം ലാഭിക്കുന്ന ഒരു ഫ്രീ AI ടൂൾ അല്ലെങ്കിൽ മൊബൈൽ പ്രൊഡക്ടിവിറ്റി ഹാക്ക്.
താഴെ പറയുന്ന ഫോർമാറ്റിൽ 35 സെക്കൻഡ് ദൈർഘ്യമുള്ള ഒരു വൈറൽ മലയാളം റീൽ സ്ക്രിപ്റ്റ് തയ്യാറാക്കുക:
1. Hook (ആദ്യ 3 സെക്കൻഡ് - ആളുകളെ പിടിച്ചുനിർത്തുന്നത്)
2. Problem & Solution (വളരെ ലളിതമായ സംസാരഭാഷയിലുള്ള മലയാളം)
3. CTA ("ഇതിന്റെ ലിങ്കും ഫ്രീ ഗൈഡും കിട്ടാൻ AI എന്ന് കമന്റ് ചെയ്യൂ")
4. Instagram Caption + 5 Hashtags
5. Visual/B-Roll നിർദ്ദേശങ്ങൾ (ഓരോ 5 സെക്കൻഡിലും സ്ക്രീനിൽ എന്ത് കാണിക്കണം)
"""

def get_active_models(headers):
    resp = requests.get("https://api.groq.com/openai/v1/models", headers=headers, timeout=30)
    resp.raise_for_status()
    all_models = [
        m["id"] for m in resp.json().get("data", [])
        if not any(x in m["id"].lower() for x in ("whisper", "guard", "tts", "orpheus", "playai"))
    ]
    preferred = [
        "meta-llama/llama-4-maverick-17b-128e-instruct",
        "meta-llama/llama-4-scout-17b-16e-instruct",
        "llama-3.3-70b-versatile",
        "qwen/qwen3-32b",
        "llama-3.1-8b-instant",
    ]
    ordered = [m for m in preferred if m in all_models] + [m for m in all_models if m not in preferred]
    return ordered

def main():
    headers = {
        "Authorization": f"Bearer {GROQ_API_KEY}",
        "Content-Type": "application/json",
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
    }
    models = get_active_models(headers)
    print("Available Groq models:", models[:5])

    script_text = None
    for model_id in models:
        payload = {
            "model": model_id,
            "messages": [{"role": "user", "content": PROMPT}],
            "temperature": 0.8,
        }
        resp = requests.post("https://api.groq.com/openai/v1/chat/completions", headers=headers, json=payload, timeout=30)
        if resp.status_code == 200:
            script_text = resp.json()["choices"][0]["message"]["content"]
            print(f"Generated successfully using {model_id}")
            break
        print(f"Skipping {model_id}: {resp.status_code} {resp.text}")

    if not script_text:
        raise RuntimeError("No active Groq chat model succeeded.")

    os.makedirs("content-bot/scripts", exist_ok=True)
    filepath = f"content-bot/scripts/{TODAY}.md"
    with open(filepath, "w", encoding="utf-8") as f:
        f.write(f"# Daily Malayalam Reel Script ({TODAY})\n\n{script_text}\n")

    print(f"Saved script to {filepath}")

if __name__ == "__main__":
    main()
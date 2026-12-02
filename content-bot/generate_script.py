import os
import datetime
import requests

GROQ_API_KEY = os.environ["GROQ_API_KEY"]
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

def main():
    url = "https://api.groq.com/openai/v1/chat/completions"
    headers = {
        "Authorization": f"Bearer {GROQ_API_KEY}",
        "Content-Type": "application/json",
    }
    payload = {
        "model": "llama-3.3-70b-versatile",
        "messages": [{"role": "user", "content": PROMPT}],
        "temperature": 0.8,
    }

    resp = requests.post(url, headers=headers, json=payload, timeout=30)
    resp.raise_for_status()
    script_text = resp.json()["choices"][0]["message"]["content"]

    os.makedirs("content-bot/scripts", exist_ok=True)
    filepath = f"content-bot/scripts/{TODAY}.md"
    with open(filepath, "w", encoding="utf-8") as f:
        f.write(f"# Daily Malayalam Reel Script ({TODAY})\n\n{script_text}\n")

    print(f"Saved script to {filepath}")

if __name__ == "__main__":
    main()
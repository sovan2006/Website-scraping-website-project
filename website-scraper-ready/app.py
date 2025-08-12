from flask import Flask, render_template, request, jsonify
from flask_cors import CORS
import requests
from bs4 import BeautifulSoup

app = Flask(__name__, template_folder="templates", static_folder="static")
CORS(app)

@app.route("/")
def home():
    return render_template("index.html")

@app.route("/scrape", methods=["POST"])
def scrape():
    try:
        data = request.get_json()
        target_url = data.get("url", "")
        options = data.get("options", {})

        if not target_url.startswith("http"):
            target_url = "https://" + target_url

        headers = {
            "User-Agent": (
                "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
                "AppleWebKit/537.36 (KHTML, like Gecko) "
                "Chrome/115.0 Safari/537.36"
            )
        }
        resp = requests.get(target_url, headers=headers, timeout=10)
        soup = BeautifulSoup(resp.text, "html.parser")

        result = {}
        result["title"] = soup.title.string if soup.title else ""

        if options.get("scrapeText"):
            result["text"] = soup.get_text(strip=True)

        if options.get("scrapeImages"):
            result["images"] = [
                img.get("src") for img in soup.find_all("img") if img.get("src")
            ]

        if options.get("scrapeLinks"):
            result["links"] = [
                a.get("href") for a in soup.find_all("a") if a.get("href")
            ]

        if options.get("scrapeHeadings"):
            result["headings"] = [
                h.get_text(strip=True)
                for h in soup.find_all(["h1", "h2", "h3", "h4", "h5", "h6"])
            ]

        return jsonify(result)

    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == "__main__":
    app.run(debug=True, port=5001, host="0.0.0.0")

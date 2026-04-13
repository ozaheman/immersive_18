with open("site_index.html", "r", encoding="utf-8") as f:
    text = f.read()

anchor = '<button id="share-outlook-btn" class="primary-button">Draft in Outlook</button>'
if anchor in text:
    new_btns = """<button id="share-wa-btn" class="primary-button" style="display:none; background-color: #25D366; color: white;">Draft in WhatsApp</button>
                            <button id="share-email-btn" class="primary-button" style="display:none;">Draft in Email</button>
                            """
    text = text.replace(anchor, anchor + '\n                            ' + new_btns)
    with open("site_index.html", "w", encoding="utf-8") as f:
        f.write(text)
    print("Buttons added successfully.")
else:
    print("Anchor button not found.")

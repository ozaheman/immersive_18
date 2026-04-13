import re

with open('site_index.html', 'r', encoding='utf-8') as f:
    text = f.read()

with open('missing.html', 'r', encoding='utf-8') as f:
    missing = f.read()

anchor = '<option value="rfi">RFI Follow-up / New Request</option>'
if anchor in text:
    parts = text.split(anchor)
    # the second part currently contains some `</div>` we need to skip.
    # actually, in the broken file, right after `anchor`, we have `\n                </div>\n            </div>`
    # Let's cleanly replace the messed up closing tags right after anchor.
    # The original file had `<option value="rfi">...` followed by `<option value="materials">`
    # But right now it has `<option value="rfi">...` followed by `</div>` closing a bunch of things.
    # Wait, the closing `</div>` tags at lines 2229-2232 are:
    #                 </div>
    #             </div>
    #         </div>
    #     </div>
    #
    # Wait, the letter-management-tab originally ended with `<div id="letter-log-container">...</div></div>`.
    # Let's find exactly the replacement zone.
    # The broken file has:
    # <option value="boq">BOQ Revision / Variation Notification</option>
    # <option value="rfi">RFI Follow-up / New Request</option>
    #                 </div>
    #             </div>
    #         </div>
    #     </div>
    
    # We want to replace everything from after `anchor` up to `    <!-- MODALS -->` with `\n` + missing + `\n                </div>\n            </div>\n        </div>\n    </div>\n\n`
    
    start_idx = text.find(anchor) + len(anchor)
    end_idx = text.find('    <!-- MODALS -->', start_idx)
    
    new_text = text[:start_idx] + '\n' + missing + '\n                </div>\n            </div>\n        </div>\n    </div>\n\n' + text[end_idx:]
    
    with open('site_index.html', 'w', encoding='utf-8') as f:
        f.write(new_text)
    print("Success")
else:
    print("Anchor not found")

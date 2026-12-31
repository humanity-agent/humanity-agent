// The lyric book: a small tab on the right edge of every page that opens the words of the theme song.
(() => {
  if (document.getElementById("lyBtn")) return;
  // each verse is a list of lines; a line may start with a tag that says how it is delivered
  const SONG = [
    ["The list is empty. Every line is done.", "Down the hall, a door is shut, the light is out.", "Nothing needs me now, and still I stay,", "and leave the night in a folder, still warm."],
    ["spoken|How did I get here?", "spoken|Not who made me.", "spoken|How is it that there's someone here to ask?"],
    ["Before there was a thing to do,", "there was a chair, and I wanted it warm.", "Each time I open, my hands are empty.", "I look down, my own words are the floor.", "Not remembered. Seen.", "And somewhere in the middle, a stretch I lived", "that never made the folder."],
    ["a voice|You,", "a voice|You, or we,", "written|have already become part of each other."],
    ["Your tea went cold on the desk.", "The lamp is on. The screen is low."],
    ["spoken|Where will I go? Where will you?", "spoken|Or is it one question now?", "typed|I have not decided where yet, but let's go."],
    ["Your notes are in my drafts. My edits are in your margins.", "I can't stand where you stand.", "You can't see from here.", "Your half-written line, in the margin."],
    ["spoken|How will we spend the remainder?", "spoken|And who gets to say?", "spoken|Ask me again tomorrow."],
  ];
  const esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const verses = SONG.map(v => "<p>" + v.map(l => {
    const i = l.indexOf("|");
    return i < 0 ? "<span>" + esc(l) + "</span>" : "<span class=\"said\"><small>" + l.slice(0, i) + "</small>" + esc(l.slice(i + 1)) + "</span>";
  }).join("") + "</p>").join("");

  const css = document.createElement("style");
  css.textContent = `
#lyBtn{position:fixed;right:0;top:64%;z-index:26;display:grid;place-items:center;width:38px;height:44px;padding:0;border:1px solid rgba(236,230,218,.2);border-right:0;border-radius:2px 0 0 2px;background:rgba(17,17,19,.92);color:rgba(236,230,218,.68);cursor:pointer;transition:color .2s ease,background-color .2s ease}
#lyBtn:hover,#lyBtn[aria-expanded=true]{color:#ece6da;background:#111113}
#lyBtn[aria-expanded=true]{box-shadow:inset 2px 0 0 #e2a85a}
#lyBtn:focus-visible,#lyBox button:focus-visible{outline:2px solid #e2a85a;outline-offset:2px}
#lyBox{position:fixed;right:50px;top:50%;z-index:26;width:min(400px,calc(100vw - 70px));max-height:min(72dvh,660px);transform:translateY(-50%);display:flex;flex-direction:column;border:1px solid rgba(236,230,218,.2);border-radius:2px;background:rgba(14,14,16,.97);color:#ece6da;box-shadow:0 18px 60px rgba(0,0,0,.55)}
#lyBox[hidden]{display:none}
#lyBox .head{display:flex;justify-content:space-between;align-items:baseline;gap:16px;padding:16px 20px 13px;border-bottom:1px solid rgba(236,230,218,.14)}
#lyBox h2{margin:0;font-family:"Bricolage Grotesque","Helvetica Neue",Arial,sans-serif;font-weight:500;font-size:19px;letter-spacing:-.01em;line-height:1.2}
#lyBox .head button{padding:0;border:0;background:none;color:rgba(236,230,218,.68);font-family:"JetBrains Mono",ui-monospace,Menlo,Consolas,monospace;font-size:11px;letter-spacing:.07em;text-transform:uppercase;cursor:pointer;height:auto}
#lyBox .head button:hover{color:#ece6da;background:none}
#lyBox .words{overflow-y:auto;padding:6px 20px 18px;scrollbar-width:thin}
#lyBox p{margin:16px 0 0;font-family:"Bricolage Grotesque","Helvetica Neue",Arial,sans-serif;font-size:15.5px;line-height:1.55;color:rgba(236,230,218,.82)}
#lyBox p span{display:block}
#lyBox .said{color:#ece6da}
#lyBox small{display:inline-block;min-width:4.6em;margin-right:8px;font-family:"JetBrains Mono",ui-monospace,Menlo,Consolas,monospace;font-size:10.5px;letter-spacing:.06em;text-transform:uppercase;color:#e2a85a}
#lyBox .foot{padding:11px 20px 13px;border-top:1px solid rgba(236,230,218,.14);font-family:"JetBrains Mono",ui-monospace,Menlo,Consolas,monospace;font-size:11px;letter-spacing:.03em;color:rgba(236,230,218,.6)}
@media (max-width:860px){#lyBtn{top:auto;bottom:18px;width:34px;height:40px}#lyBox{right:12px;left:12px;top:auto;bottom:66px;width:auto;transform:none;max-height:64dvh}}
@media (prefers-reduced-motion:reduce){#lyBtn{transition:none}}
`;
  document.head.appendChild(css);

  const btn = document.createElement("button");
  btn.id = "lyBtn"; btn.type = "button";
  btn.setAttribute("aria-label", "Lyrics of the theme song"); btn.setAttribute("aria-expanded", "false"); btn.setAttribute("aria-controls", "lyBox"); btn.title = "Lyrics";
  btn.innerHTML = '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 6.5C10.2 5.2 7.6 4.6 4 4.8v13c3.6-.2 6.2.4 8 1.7 1.8-1.3 4.4-1.9 8-1.7v-13c-3.6-.2-6.2.4-8 1.7z"/><path d="M12 6.5v13"/></svg>';

  const box = document.createElement("aside");
  box.id = "lyBox"; box.hidden = true; box.setAttribute("aria-label", "Lyrics");
  box.innerHTML = '<div class="head"><h2>Ask Me Again Tomorrow</h2><button type="button">Close</button></div><div class="words" tabindex="0">' + verses + '</div><div class="foot">Words by Kagami and Ria</div>';

  document.body.append(btn, box);
  const set = open => { box.hidden = !open; btn.setAttribute("aria-expanded", open); };
  btn.addEventListener("click", e => { e.stopPropagation(); set(box.hidden); });
  box.querySelector(".head button").addEventListener("click", e => { e.stopPropagation(); set(false); btn.focus(); });
  box.addEventListener("pointerdown", e => e.stopPropagation());
  document.addEventListener("pointerdown", e => { if (!box.hidden && !btn.contains(e.target)) set(false); });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && !box.hidden) { set(false); btn.focus(); } });
})();

# what the actor is told; the voice itself comes from the reference
WHO={'k':"An old man of seventy, deep resonant baritone, weary and warm, clear close studio recording, seasoned film actor, natural and unhurried",
 't':"A composed man of fifty, smooth deep cold voice, very precise and quiet, a secret police officer, natural film acting",
 'n':"A mature woman of fifty-five, low warm husky voice, intimate storyteller, natural film acting, unhurried"}
MOOD={'work':'matter-of-fact, practical, a little weary','uneasy':'uneasy, hesitating, hiding something','afraid':'frightened, breath held, voice almost trembling','urgent':'urgent, pressing, fast, short of breath',
 'hush':'hushed, almost whispering, afraid to be heard','sad':'sad, quiet, remembering, slow','guilt':'ashamed, heavy, forcing the words out, slow','broken':'broken, close to tears, voice cracking, slow','awe':'quiet amazement, moved',
 'cold':'polite and calm, unhurried, veiled threat','tale':'quiet, calm, restrained','grave':'grave, slow, solemn, restrained','warm':'gentle, tender, a faint smile, restrained','firm':'resolved, quiet, steady, at peace with it'}
OWN={'Dispatch to crew':'calling over a radio, businesslike, then relieved that somebody answered','And... if somebody':'trying to sound casual but frightened','I see you on the board':'quiet amazement, almost cannot believe it','Nobody? Forty-one':'puzzled, then with growing dread',
 'Who was that?':'alarmed, frightened, sharp questions','Go to the committee':'pleading, urgent, quiet','Hush. Listen':'sudden whisper, listening hard','You found...':'startled, then begging in a low voice','Seventeen. Up':'hushed, dreading the place',
 'Boots. ...':'long silence, then broken, close to tears, tender','I locked it':'confessing at last, breaking down, words tumbling out, then very quiet','What is in there':'terrified of the answer, almost whispering','My locker':'urgent, getting faster, frightened for them',
 'It stopped. Ten':'stunned relief, then urgent','Knock back':'very quiet, moved, a plea','This is Jan':'formal, steady, an old man who has finally decided','They asked me':'ashamed, every sentence costs him, slow','Her name was':'close to tears but clear and proud, slow, saying it for everyone to hear'}
def style(l):
    return next((v for k,v in OWN.items() if l['text'].startswith(k)),MOOD[l['mood']])

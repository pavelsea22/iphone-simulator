export const names=['Alex','Maya','Ben']
const interests=['working on a new song','sorting through my photos from the coast','making pizza from scratch']
const suggestions=['the record store on Pike','the waterfront for sunset photos','that little pizza place in Ballard']
const dayPattern=/\b(?:today|tonight|tomorrow|saturday|sunday|monday|tuesday|wednesday|thursday|friday|this weekend)\b/ig
const activity=/\b(?:coffee|tea|lunch|dinner|breakfast|a walk|a movie|drinks|pizza|a hike|a ride|brunch|a beer|a concert|photos)\b/ig
const hour=/\b(?:(?:at|around|make it|how about|actually|instead at) )?((?:[01]?\d|2[0-3])(?::[0-5]\d)?(?: ?[ap]m)?)\b/ig
function appointment(history){
 let plan,when,time,venue
 for(let {body,mine} of history){
 if(!mine)continue
 if(/\b(cancel|never mind|forget it|can't make it)\b/i.test(body.replaceAll('’',"'"))){
 plan=when=time=venue=undefined;continue
 }
 const next=body.match(activity)?.at(-1)
 if(next&&next.toLowerCase()!==plan?.toLowerCase()){plan=next;venue=undefined}
 when=body.match(dayPattern)?.at(-1)||when
 for(const [full,value] of body.matchAll(hour)){
 if(full!==value||/:|m/i.test(value)||body.trim().startsWith(value))time=value
 }
 const location=body.match(/\b(?:at|near|outside) (?!around\b)([a-z][\w'’ -]*?)(?=\s+(?:at|around|on|tomorrow|today|tonight|instead|this weekend)\b|[.!?,]|$)/i)
 if(location)venue=location[1]
 }
 return {plan,when,time,venue}
}
export function reply(i,m,t,contactName=names[i]){
 i%=interests.length
 const a=m.toLowerCase().replaceAll('’',"'").trim(),pick=(...items)=>items[t.length%items.length]
 const {plan,when,time,venue}=appointment(t)
 const previous=t.filter(x=>x.mine).map(x=>x.body).join(' ')
 const place=venue||(/coffee|tea|breakfast|brunch/i.test(plan)?'the café by the ferry terminal':/movie/i.test(plan)?'the Egyptian':/walk|ride|hike/i.test(plan)?'Green Lake':/dinner|pizza|lunch/i.test(plan)?'the pizza place on Market':suggestions[i])
 const last=t.filter(x=>!x.mine).at(-1)?.body||''
 const name=[...previous.matchAll(/(?:my name is|call me) ([a-z'-]+)/ig)].at(-1)?.[1]
 const summary=[plan,when,time&&'at '+time,venue&&'at '+venue].filter(Boolean).join(' ')
 if(/cancel|never mind|forget it|can.t make|reschedule/.test(a))return 'No worries. We can find another day.'
 if(/what.s my name|remember my name|what is my name/.test(a))return name?'You told me it’s '+name+'.':'What should I call you?'
 if(/what (?:did i|were we|are our plans)|remember|remind me/.test(a))return summary?'We were talking about '+summary+'. Still interested?':'We haven’t settled on a plan yet.'
 if(/what time|^when\b/.test(a)&&(when||time))return [when,time&&'at '+time].filter(Boolean).join(' ') + (time?'. Still good?':' — how about 6:30?')
 if(/^(yes|yeah|ok|sure|please|sounds good)\b/.test(a)&&/what happened/i.test(last))return 'I’m listening. Take your time.'
 if(/what happened/i.test(last))return /^(no|nah)\b/.test(a)?'Okay. I’m here if you change your mind.':'That sounds tough. Would it help to talk on the phone?'
 if(/^(and you|how about you|what about you|you)\??$/.test(a))return 'I’m '+interests[i]+'. '+['Want to hear the demo?','I got a great shot of the lighthouse!','Want me to save you a slice?'][i]
 if(/^(yes|yeah|sure|ok|sounds good)\b/.test(a)&&/demo|lighthouse|slice/.test(last))return ['I’ll play it for you next time you’re here.','I’ll show you the pictures when we meet.','I’ll set one aside. Extra basil?'][i]
 if(/^(actually |how about |make it |instead )?\d{1,2}(:\d\d)?( ?[ap]m)?( instead)?[?!.]?$/.test(a)&&time)return time+' works. See you at '+place+'!'
 if(name&&/my name is|call me /.test(a))return 'Hey '+name+'! What are you up to?'
 if(/my name/.test(a))return name?'You told me it’s '+name+'.':'You haven’t told me yet. What should I call you?'
 if(/your name|who are you/.test(a))return 'It’s '+contactName+'! Did you lose your contacts again?'
 if(/how old are you/.test(a))return ['I just turned 27. Remember that birthday gig?','29, for another two months!','I’m 31. How old did you think I was?'][i]
 if(/favorite|favourite/.test(a)){
 if(/song|band|music/.test(a))return ['The Beatles. I keep coming back to Something for that guitar solo.','Kate Bush. Running Up That Hill is still my favorite.','Probably Dire Straits. Have you heard the live version of Sultans of Swing?'][i]
 if(/food|pizza/.test(a))return ['Fish tacos, especially with lime.','Fresh pasta. You?','Mushroom pizza with extra basil.'][i]
 if(/movie|film/.test(a))return ['Blade Runner. I love that soundtrack.','Lost in Translation. Every frame looks like a photograph.','The Big Lebowski. I’ve lost count of how many times I’ve seen it.'][i]
 }
 if(/what (?:do you do|is your job)|where do you work/.test(a))return ['I teach guitar at a little music shop on Capitol Hill.','I shoot portraits and a few weddings. Weekends get pretty busy.','I work at a bakery. The early mornings are brutal, but the bread is worth it.'][i]
 if(/sad|lonely|awful|bad day|upset|depress|stressed|terrible/.test(a))return 'I’m sorry. Want to tell me what happened? I’ve got time.'
 if(/tired|sleepy/.test(a))return 'Long day? We can always catch up tomorrow.'
 if(/love you|miss you/.test(a))return 'I miss hanging out with you too. Are you around this weekend?'
 if(/how are|how.s it|how have|what.s up|what are you (doing|up to)|^sup/.test(a))return 'Pretty good! I’m '+interests[i]+'. How about you?'
 if(/weather|rain|sunny/.test(a))return 'Looks clear here in Seattle. Want to take a walk before it starts raining again?'
 if(/where are you/.test(a))return 'I’m home, '+interests[i]+'. Where are you?'
 if(/where|which place/.test(a))return venue?'Let’s meet at '+venue+'. I’ll wait outside.':'How about '+place+'? I can meet you outside.'
 if(/what time|^when/.test(a))return 'How about '+(/coffee|breakfast/i.test(plan)?'10 in the morning':'6:30')+'?'
 if(/^no\b|^nah|busy/.test(a))return 'No worries, let’s find another day. What works better for you?'
 if(/\blate\b|on my way|headed over/.test(a))return 'Take your time. Text me when you get here!'
 if(/^(good|great|fine|pretty good|i.m (good|fine|doing well))\b/.test(a)&&/how|day/i.test(last))return 'Glad to hear it. Want to check out '+suggestions[i]+' this weekend?'
 if(/coffee|tea\b|dinner|breakfast|walk|movie|lunch|drinks|beer|pizza|brunch|hike|hang out|meet|free\b|plans|concert|tomorrow|tonight|weekend|\bday\b|\d(:\d\d| ?[ap]m)|^at \d/.test(a)){
 let s=[plan,when,time&&'at '+time].filter(Boolean).join(' ')
 return (s?s[0].toUpperCase()+s.slice(1):'That')+' works for me. '+(venue?'See you at '+venue+'!':last.includes(place)?'See you there!':'How about '+place+'?')
 }
 if(/^(yes|sure|ok|yeah|sounds good)/.test(a)&&/weekend|tonight|pizza|walk/.test(last))return 'Great! How about '+(/tonight|pizza/.test(last)?'6:30 tonight':'Saturday at 10')+'?'
 if(/^(yes|ok|sure|great|sounds good|perfect|yeah|cool)\b/.test(a))return last.includes(place)||plan?'It’s a plan! See you there.':'Nice! Tell me more.'
 if(/thanks|thank you/.test(a))return 'Anytime!'
 if(/good ?night|bye|see you/.test(a))return 'Talk soon! :)'
 if(/iphone|phone/.test(a))return 'The new iPhone? I still can’t believe you can zoom in with two fingers. How’s the keyboard?'
 if(/music|song|beatles|guitar|band/.test(a))return 'I’ve been listening to Abbey Road all week. What’s on your iPod?'
 if(/photo|camera|picture/.test(a))return 'Let’s take the cameras down to the pier. The light is great just before sunset.'
 if(/joke/.test(a)||/another/.test(a)&&/scarecrow|piano/.test(last))return last.includes('scarecrow')?'Why was the piano locked? Someone took its keys.':'Why did the scarecrow get promoted? He was outstanding in his field.'
 if(/^(hi|hello|hey|yo|good morning)\b/.test(a))return pick('Hey! How’s your day going?','Hi! Just finished '+interests[i]+'. What’s new?','Hey there! Any plans for tonight?')
 if(/\?$/.test(a))return pick('I’m honestly not sure. What do you think?','Good question. Let me think about that one.')
 return pick('What happened next?','Tell me more about that.','And how did that go?')
}

// The format engines (owner, Dec 4 2026: "I need to build these"). Each format from her reference library gets the same
// pipeline as the Story engine (api/stories.js): suggest topics -> tick -> make all (research -> write -> check -> pictures -> rules).
// Every format renders through the approved story template (formats/story.js: carousel + voiced reel, house styles, no black).
// A recipe here only changes WHAT the post is and how its slides/beats are arranged; the playbook rules still apply to all.
// MONEY RULE: Claude + ElevenLabs credits only. Nothing here may call another paid service.

export const FORMATS = {
  'story': {name: 'Stories', recipe: '', suggest: '', research: ''},

  'one-word-reel': {name: 'One-word reel', kind: 'oneword',
    suggest: `One-word reels (owner's reference @artlegado "MONET": one word fixed on screen over a fast run of 12-14 paintings, music, no voice; very high saves). The word is either ONE famous painter's surname (died before 1955, with many public-domain works at the Art Institute of Chicago: Monet, Cassatt, Renoir, Degas, Cézanne, Pissarro, Morisot, Sargent, Homer, Caillebotte, Seurat, Hiroshige, Hokusai, Toulouse-Lautrec, Gauguin, Whistler, Corot, Rembrandt, Vermeer, Turner) or ONE subject word painted by many (SNOW, SEA, BLUE, GARDENS, CATS, NIGHT, FLOWERS, RAIN). In 'topic' put the word itself (e.g. "CASSATT" or "SNOW"); in hook say what the reel shows.`},
  'one-artist-reel': {name: 'One-artist reel (narrated)',
    suggest: `One-artist reels (owner's reference: a simple Monet reel with very high saves, no selling): ONE famous artist and ONE subject they returned to, seen through their own paintings ("Monet's garden through Monet's eyes", "Hokusai's waves", "Vermeer's windows", "Van Gogh's night skies", "Cassatt's mothers and children"). The artist must have died before 1955 so 10+ public-domain paintings exist on Wikimedia Commons or museum open access.`,
    research: 'List 12-14 real, public-domain paintings by this artist on this subject (exact title, year, museum) and the true facts that link them (where, when, why the artist kept painting it).',
    recipe: `FORMAT: ONE-ARTIST REEL (the owner's Monet reference). One artist, one subject, seen through the artist's own paintings, in date order. It sells nothing; it is a slow, beautiful look that people save.
- Reel 11-13 beats: EVERY beat except the last is kind 'art' showing a DIFFERENT painting by THIS artist of this subject (image_query = exact painting title + artist). Beat 1 is kind 'photo' or 'art' with 'hook' = 2-5 words in caps with one **phrase** (e.g. "MONET'S GARDEN, **through his eyes**"). Label 'text' = the painting's title and year ("The Japanese Footbridge, 1899"). The voice tells the plain story of the artist and this subject in order (where, when, why he kept returning), 100-135 words.
- Carousel 10-12 slides: cover (the most famous of these paintings, head = the artist + the subject), then plate slides (each a different painting whole, head = one fact about it), one heart slide with the story in two sentences in the middle, the easy question on a caps slide, end.
- Never a painting by another artist; never the same painting twice.`},

  'themed-artists': {name: 'Themed artists carousel',
    suggest: `Themed artists carousels (reference @tsz.arts "Studios"): ONE theme seen across 5-7 famous artists, one artist per slide (artists' studios, artists' gardens, artists who painted their mothers, artists' cats, the view from their window, painted letters, their last paintings). Artists who died before 1955 so pictures are public domain.`,
    research: 'For each of 6-7 famous artists, give one real artwork or period photograph on this theme (exact title, year, museum) and one true, little-known fact that ties the artist to the theme.',
    recipe: `FORMAT: THEMED ARTISTS CAROUSEL. One theme, 5-7 famous artists, one artist per slide, each with a real picture on the theme and one true fact.
- Carousel 10-12 slides: cover (the theme in plain words + the most famous picture), a heart slide that sets up the theme in two sentences, then one plate (artwork) or photo (period photograph) slide per artist: head = the artist's name + the fact in one line, line = the work's title and year in words; the easy question on a caps slide; end.
- Reel 10-12 beats: one beat per artist (kind art or photo, each a different picture), label = artist + what we see ("Monet's studio boat, 1874"); the voice walks from artist to artist in one plain flowing story.`},

  'one-subject': {name: 'One subject, many hands',
    suggest: `One subject painted by many hands (reference @biografiadaarte "Flowers", 26K likes): ONE everyday subject and how 6-8 famous artists painted it (sunflowers, the sea, snow, a cup of tea, reading, sleep, the moon, cats, rain, bridges). Artists who died before 1955.`,
    research: 'List 8 famous public-domain paintings of this one subject by 8 different artists (exact title, artist, year, museum), with one true fact for each.',
    recipe: `FORMAT: ONE SUBJECT, MANY HANDS. One subject, 6-8 artists, each painting shown whole so people compare how each saw it.
- Carousel 10-12 slides: cover (the subject in one or two words + the most famous painting), then plate slides, one painting per artist, whole, head = the artist's name + how they saw it in a few plain words, line = one true fact; a heart slide in the middle; the easy question ("Which one would you hang at home?") on a caps slide; end.
- Reel 10-12 beats: all kind 'art', a different painting per beat, label = "Artist, Title, year"; the voice moves through the centuries in order.`},

  'own-words': {name: 'In their own words',
    suggest: `In their own words (reference @erichendrikx): a famous artist's REAL words, from their letters, diaries or recorded interviews, about their life and work, each with who said it, to whom and when (Van Gogh's letters to Theo, Frida Kahlo's diary, Monet on his garden, Georgia O'Keeffe on flowers, Cézanne's letters, Mary Cassatt's letters). For art lovers, never as advice to artists.`,
    research: 'Find 6-8 verbatim quotes by this artist with the exact source (letter number and date, diary, interview, book), the URL where the quote is printed, and the context (to whom, when, what was happening).',
    recipe: `FORMAT: IN THEIR OWN WORDS. A famous artist's real words, in order through their life, each with its context. For people who love art; never coaching or advice.
- Every quote is VERBATIM from the notes, with its context first in the same slide: who said it, to whom, when ("In a letter to his brother Theo, September 1888:"). A quote not in the notes word for word is not used.
- Carousel 10-12 slides: cover (the artist's portrait or most famous work + their name + "in their own words"), then pairs: a heart slide with the context and the quote, followed by a plate of the work they were talking about (never two text slides in a row); the easy question on a caps slide; end.
- Reel 10-12 beats: each beat a different work or photograph from that moment of their life, the voice gives the context and the quote; label = what we see and when.`},

  'identity': {name: 'Identity: no art school / never too late',
    suggest: `Identity stories (reference @art_storefronts "No art school", 1K shares): famous artists whose path surprises people, told as real stories: never went to art school, started late, had another job, were turned down (Henri Rousseau the customs officer, Grandma Moses who started at 78, Van Gogh who began at 27, Gauguin the stockbroker, Hilma af Klint hidden for decades, Séraphine Louis the housekeeper). For art lovers, not coaching.`,
    research: 'Give the true story in order with dates: what they did before, when and how they started making art, the turning point, how the world saw them, what happened in the end. Name 6+ public-domain artworks and period photographs (exact titles) for each moment.',
    recipe: `FORMAT: IDENTITY. One famous artist whose path surprises people (no art school, a late start, another job, turned down), told as a plain true story in order. It is their story, not a lesson; never "you can too", never advice to the reader.
- Carousel 10-12 slides: cover (their best-known work + the surprising fact as the hook, e.g. "He was a **customs officer**."), face (their photo or self-portrait), then plate/photo slides moving the story forward, one heart slide, the easy question on a caps slide, end.
- Reel 10-12 beats, a different picture on every beat (their works and period photos), the hook in caps on beat 1.`},

  'manifesto': {name: 'Manifesto (what ATH believes)',
    suggest: `Manifesto posts for Arts to Hearts Project (reference @noirohio chant, 35K shares): short, warm, repeatable lines about what we believe about art, artists and the people who love and buy art (e.g. "Buy the art you love from a living artist", "Hang it where you see it every day", "Art is for everyone who looks", "Every artist was a beginner"). Each paired with public-domain paintings. Never coaching, never a sales pitch, never counts or claims about ATH.`,
    research: 'Pick 10-12 famous public-domain paintings (exact title, artist, year, museum) whose subject matches each line of the manifesto (people looking at art, artists at work, homes with pictures, collectors, studios).',
    recipe: `FORMAT: MANIFESTO. A short chant of what Arts to Hearts Project believes, line by line, each line carried by a public-domain painting that shows it. Warm, plain, repeatable; a voice people want to share. No facts about ATH (no counts, no programmes), no selling, no coaching; every line is a belief, not a claim.
- Carousel 10-12 slides: cover (the first line + a painting), then caps slides (one belief each, bg pink/white/burg alternating) between plate slides (a painting that shows the belief, head = the next line); never two caps slides in a row; the easy question ("Which line would you put on your wall?") on a caps slide; end.
- Reel 10-12 beats, the manifesto read as one rhythm (short lines, repeated opening words), a different painting on every beat, label = the painting's title, artist and year.
- 'facts' lists each painting with its museum page.`},

  'quiet-rec': {name: 'Quiet recommendation',
    suggest: `Quiet recommendations (reference @counterprintbooks "Art Cure"): one real book, film or documentary about art or an artist that art lovers will love (Van Gogh's letters, "The Story of Art" by Gombrich, "Lust for Life", "Girl with a Pearl Earring" novel, "Loving Vincent", "Mr. Turner", "Frida", "Ways of Seeing" by John Berger, "Hockney's A Bigger Message"). Told as why it is worth your evening, with the real artworks it is about.`,
    research: 'Give the real facts about this book or film (author/director, year, what it is about, what critics or the publisher say, awards) with URLs, and 8+ public-domain artworks by the artist(s) it is about (exact titles).',
    recipe: `FORMAT: QUIET RECOMMENDATION. One real book, film or documentary about art, recommended quietly, like a friend would: what it is, who made it, what it shows you, the one moment that stays with you. The pictures are the public-domain artworks it is about (never the book cover or film stills, which are not ours).
- Carousel 9-11 slides: cover (an artwork it is about + head "**One** book for a slow Sunday" style hook naming the book/film), heart slide (what it is, who made it, year), plate slides (the works it talks about, head = what the book/film tells us about each, sourced), the easy question ("Have you read it?") on a caps slide; end.
- Reel 9-11 beats, a different artwork per beat; label = the artwork's title + year.`},

  'buyer-profile': {name: 'Collectors: buyer profile / running sentence',
    suggest: `Collector posts (reference @theartquotient "Gen Z buyers" running sentence): real stories of famous art collectors and how they bought, told so new collectors recognise themselves (Gertrude Stein buying Matisse and Picasso when they were unknown, Peggy Guggenheim buying "a picture a day", the Shchukin brothers, Isabella Stewart Gardner, Dr Albert Barnes, Louisine Havemeyer advised by Mary Cassatt, the Cone sisters of Baltimore, Theo van Gogh as a dealer).`,
    research: 'Give the true story of this collector in order with dates: who they were, the first work they bought and what it cost if known, who they bought from, what people said, what the collection became. Name 8+ public-domain works they owned (exact titles) and period photos of the collector.',
    recipe: `FORMAT: COLLECTORS (running sentence). The true story of one famous collector, told as ONE running sentence that carries across the slides ("She bought a painting... that everyone laughed at... from a painter nobody knew..."), each slide ending mid-thought so people swipe. For new and future art buyers: real people, real purchases, nothing invented; no advice, no selling.
- Carousel 10-12 slides: cover (the collector's photo or a famous work they owned + the hook), then photo/plate slides, each one part of the running sentence in 'head' and one sourced fact in 'line', one heart slide, the easy question about the works ("Which one would you have bought?") on a caps slide; end.
- Reel 10-12 beats, a different picture on every beat (works they owned, period photos), the voice reads the running sentence as one story.`},
};
export const formatOf = id => FORMATS[id] ? id : 'story';

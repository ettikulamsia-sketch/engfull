(function () {
  'use strict';

  // Application state holding navigation, audio toggles, and active speech/word highlights
  const state = {
    activeView: 'home',
    selectedLessonId: null,
    selectedUnitFilter: 'ALL',
    searchQuery: '',
    soundEnabled: true,
    fullReadEnabled: true,
    isSpeaking: false,
    speakingMode: null,
    speakingLang: null,
    activeSentenceIndex: null,
    isolatedWord: '',
    activeWordIndex: null,
    availableVoices: [],
  };

  // Joined Malayalam word dictionary (each word maps to a clear Malayalam meaning)
  const WORD_ML_MAP = {
    a: 'ഒരു',
    an: 'ഒരു',
    the: 'ആ',
    and: 'കൂടാതെ',
    or: 'അല്ലെങ്കിൽ',
    but: 'എന്നാൽ',
    so: 'അതുകൊണ്ട്',
    for: 'വേണ്ടി',
    of: 'ന്റെ',
    to: 'ലേക്ക്',
    in: 'ഉള്ളിൽ',
    on: 'മുകളിൽ',
    at: 'അടുത്ത്',
    by: 'കൊണ്ട്',
    from: 'നിന്ന്',
    with: 'ഒപ്പം',
    without: 'ഇല്ലാതെ',
    as: 'പോലെ',
    is: 'ആണ്',
    are: 'ആണ്',
    was: 'ആയിരുന്നു',
    were: 'ആയിരുന്നു',
    be: 'ആയിരിക്കുക',
    been: 'ആയിരുന്നു',
    being: 'നിലനിൽപ്പ്',
    have: 'ഉണ്ട്',
    has: 'ഉണ്ട്',
    had: 'ഉണ്ടായിരുന്നു',
    do: 'ചെയ്യുക',
    does: 'ചെയ്യുന്നു',
    did: 'ചെയ്തു',
    done: 'ചെയ്ത',
    not: 'അല്ല',
    no: 'ഇല്ല',
    yes: 'അതെ',
    i: 'ഞാൻ',
    my: 'എന്റെ',
    me: 'എന്നെ',
    mine: 'എന്റേത്',
    myself: 'ഞാൻ തന്നെ',
    we: 'ഞങ്ങൾ',
    our: 'ഞങ്ങളുടെ',
    us: 'ഞങ്ങളെ',
    ours: 'ഞങ്ങളുടേത്',
    you: 'നിങ്ങൾ',
    your: 'നിങ്ങളുടെ',
    yours: 'നിങ്ങളുടേത്',
    he: 'അവൻ',
    his: 'അവന്റെ',
    him: 'അവനെ',
    himself: 'അവൻ തന്നെ',
    she: 'അവൾ',
    her: 'അവളുടെ',
    hers: 'അവളുടേത്',
    herself: 'അവൾ തന്നെ',
    it: 'അത്',
    its: 'അതിന്റെ',
    itself: 'അത് തന്നെ',
    they: 'അവർ',
    them: 'അവരെ',
    their: 'അവരുടെ',
    theirs: 'അവരുടേത്',
    themselves: 'അവർ തന്നെ',
    this: 'ഇത്',
    that: 'അത്',
    these: 'ഇവ',
    those: 'അവ',
    who: 'ആര്',
    whom: 'ആരെ',
    whose: 'ആരുടെ',
    what: 'എന്ത്',
    when: 'എപ്പോൾ',
    where: 'എവിടെ',
    why: 'എന്തുകൊണ്ട്',
    how: 'എങ്ങനെ',
    all: 'എല്ലാം',
    each: 'ഓരോന്നും',
    every: 'ഓരോ',
    everyone: 'എല്ലാവരും',
    everybody: 'എല്ലാവരും',
    everything: 'എല്ലാം',
    someone: 'ആരോ ഒരാൾ',
    somebody: 'ആരോ ഒരാൾ',
    something: 'എന്തോ ഒന്ന്',
    anyone: 'ആരെങ്കിലും',
    anything: 'എന്തെങ്കിലും',
    nothing: 'ഒന്നുമില്ല',
    none: 'ആരുമില്ല',
    both: 'രണ്ടും',
    either: 'രണ്ടിലൊന്ന്',
    neither: 'രണ്ടുമല്ല',
    some: 'ചില',
    many: 'പല',
    much: 'കൂടുതൽ',
    more: 'കൂടുതൽ',
    most: 'ഏറ്റവും കൂടുതൽ',
    few: 'കുറച്ച്',
    little: 'ചെറിയ',
    less: 'കുറവ്',
    least: 'ഏറ്റവും കുറവ്',
    one: 'ഒന്ന്',
    two: 'രണ്ട്',
    three: 'മൂന്ന്',
    four: 'നാല്',
    five: 'അഞ്ച്',
    first: 'ആദ്യത്തെ',
    second: 'രണ്ടാമത്തെ',
    third: 'മൂന്നാമത്തെ',
    last: 'അവസാനത്തെ',
    next: 'അടുത്ത',
    new: 'പുതിയ',
    old: 'പഴയ',
    young: 'ചെറുപ്രായമുള്ള',
    good: 'നല്ലത്',
    better: 'കൂടുതൽ നല്ലത്',
    best: 'ഏറ്റവും നല്ലത്',
    bad: 'മോശമായ',
    worse: 'കൂടുതൽ മോശമായ',
    worst: 'ഏറ്റവും മോശമായ',
    great: 'മികച്ച',
    small: 'ചെറിയ',
    big: 'വലിയ',
    large: 'വലിയ',
    long: 'നീണ്ട',
    short: 'ചെറിയ',
    high: 'ഉയർന്ന',
    low: 'താഴ്ന്ന',
    deep: 'ആഴമുള്ള',
    dark: 'ഇരുണ്ട',
    light: 'വെളിച്ചം',
    bright: 'പ്രകാശമുള്ള',
    white: 'വെളുത്ത',
    black: 'കറുത്ത',
    red: 'ചുവന്ന',
    green: 'പച്ച',
    blue: 'നീല',
    pink: 'പിങ്ക്',
    day: 'ദിവസം',
    days: 'ദിവസങ്ങൾ',
    night: 'രാത്രി',
    nights: 'രാത്രികൾ',
    morning: 'രാവിലെ',
    evening: 'വൈകുന്നേരം',
    year: 'വർഷം',
    years: 'വർഷങ്ങൾ',
    time: 'സമയം',
    times: 'തവണകൾ',
    life: 'ജീവിതം',
    live: 'ജീവിക്കുക',
    lived: 'ജീവിച്ചു',
    living: 'ജീവിക്കുന്ന',
    world: 'ലോകം',
    earth: 'ഭൂമി',
    sky: 'ആകാശം',
    moon: 'ചന്ദ്രൻ',
    star: 'നക്ഷത്രം',
    stars: 'നക്ഷത്രങ്ങൾ',
    shine: 'തിളങ്ങുക',
    shines: 'തിളങ്ങുന്നു',
    water: 'വെള്ളം',
    wind: 'കാറ്റ്',
    winds: 'കാറ്റുകൾ',
    ocean: 'സമുദ്രം',
    sea: 'കടൽ',
    sand: 'മണൽ',
    sands: 'മണലുകൾ',
    stone: 'കല്ല്',
    wall: 'മതിൽ',
    gate: 'ഗേറ്റ്',
    yard: 'മുറ്റം',
    home: 'വീട്',
    house: 'വീട്',
    family: 'കുടുംബം',
    mother: 'അമ്മ',
    mom: 'അമ്മ',
    father: 'അച്ഛൻ',
    child: 'കുട്ടി',
    children: 'കുട്ടികൾ',
    boy: 'ആൺകുട്ടി',
    girl: 'പെൺകുട്ടി',
    kid: 'കുട്ടി',
    people: 'ജനങ്ങൾ',
    mankind: 'മനുഷ്യരാശി',
    person: 'വ്യക്തി',
    friend: 'സുഹൃത്ത്',
    friends: 'സുഹൃത്തുക്കൾ',
    love: 'സ്നേഹം',
    loved: 'സ്നേഹിച്ചു',
    happiness: 'സന്തോഷം',
    happy: 'സന്തോഷമുള്ള',
    sadness: 'ദുഃഖം',
    sad: 'ദുഃഖമുള്ള',
    pain: 'വേദന',
    suffering: 'കഷ്ടപ്പാട്',
    pity: 'കരുണ',
    knowledge: 'അറിവ്',
    know: 'അറിയുക',
    knew: 'അറിഞ്ഞു',
    known: 'അറിയപ്പെടുന്ന',
    heart: 'ഹൃദയം',
    hearts: 'ഹൃദയങ്ങൾ',
    mind: 'മനസ്സ്',
    minds: 'മനസ്സുകൾ',
    hope: 'പ്രതീക്ഷ',
    joy: 'സന്തോഷം',
    cat: 'പൂച്ച',
    cats: 'പൂച്ചകൾ',
    dog: 'നായ',
    dogs: 'നായ്ക്കൾ',
    puppy: 'നായ്ക്കുട്ടി',
    puppies: 'നായ്ക്കുട്ടികൾ',
    deaf: 'കേൾവിശക്തിയില്ലാത്ത',
    dumb: 'സംസാരശേഷിയില്ലാത്ത',
    beautiful: 'മനോഹരമായ',
    king: 'രാജാവ്',
    name: 'പേര്',
    named: 'പേരിട്ടു',
    word: 'വാക്ക്',
    words: 'വാക്കുകൾ',
    travel: 'യാത്ര',
    traveller: 'യാത്രക്കാരൻ',
    car: 'കാർ',
    cars: 'കാറുകൾ',
    window: 'ജാലകം',
    blurred: 'മങ്ങിയ',
    trees: 'മരങ്ങൾ',
    tree: 'മരം',
    roses: 'റോസാപ്പൂക്കൾ',
    rose: 'റോസാപ്പൂവ്',
    clouds: 'മേഘങ്ങൾ',
    cloud: 'മേഘം',
    rainbow: 'മഴവിൽ',
    eggs: 'മുട്ടകൾ',
    egg: 'മുട്ട',
    dreams: 'സ്വപ്നങ്ങൾ',
    dream: 'സ്വപ്നം',
    designing: 'രൂപകല്പന ചെയ്യൽ',
    kindness: 'ദയ',
    angel: 'മാലാഖ',
    disguise: 'വേഷപ്രച്ഛന്നം',
    reformation: 'മാനസാന്തരം',
    radha: 'രാധ',
    fufi: 'ഫ്യൂഫി',
    panther: 'പാന്തർ',
    ozymandias: 'ഒസിമാൻഡിയാസ്',
    passion: 'തീവ്രവികാരം',
    passions: 'തീവ്രവികാരങ്ങൾ',
    longing: 'തീവ്രമായ ആഗ്രഹം',
    search: 'അന്വേഷണം',
    ecstasy: 'പരമാനന്ദം',
    loneliness: 'ഏകാന്തത',
    heaven: 'സ്വർഗ്ഗം',
    famine: 'ക്ഷാമം',
    poverty: 'ദാരിദ്ര്യം',
    despair: 'നിരാശ',
    anguish: 'കഠിനമായ മനോവേദന',
    burglar: 'മോഷ്ടാവ്',
    vet: 'മൃഗഡോക്ടർ',
    jump: 'ചാടുക',
    jumped: 'ചാടി',
    come: 'വരുക',
    came: 'വന്നു',
    go: 'പോകുക',
    went: 'പോയി',
    gone: 'പോയി',
    see: 'കാണുക',
    saw: 'കണ്ടു',
    seen: 'കണ്ട',
    look: 'നോക്കുക',
    looked: 'നോക്കി',
    call: 'വിളിക്കുക',
    called: 'വിളിച്ചു',
    say: 'പറയുക',
    said: 'പറഞ്ഞു',
    tell: 'പറയുക',
    told: 'പറഞ്ഞു',
    ask: 'ചോദിക്കുക',
    asked: 'ചോദിച്ചു',
    give: 'നൽകുക',
    gave: 'നൽകി',
    take: 'എടുക്കുക',
    took: 'എടുത്തു',
    make: 'ഉണ്ടാക്കുക',
    made: 'ഉണ്ടാക്കി',
    find: 'കണ്ടെത്തുക',
    found: 'കണ്ടെത്തി',
    think: 'വിചാരിക്കുക',
    thought: 'വിചാരിച്ചു',
    feel: 'അനുഭവിക്കുക',
    felt: 'അനുഭവിച്ചു',
    want: 'ആഗ്രഹിക്കുക',
    wanted: 'ആഗ്രഹിച്ചു',
    try: 'ശ്രമിക്കുക',
    tried: 'ശ്രമിച്ചു',
    help: 'സഹായിക്കുക',
    helped: 'സഹായിച്ചു',
    cry: 'കരയുക',
    cried: 'കരഞ്ഞു',
    crying: 'കരയുന്നു',
    die: 'മരിക്കുക',
    died: 'മരിച്ചു',
    dead: 'മരിച്ച',
    death: 'മരണം',
    alone: 'ഒറ്റയ്ക്ക്',
    together: 'ഒരുമിച്ച്',
    always: 'എപ്പോഴും',
    never: 'ഒരിക്കലും ഇല്ല',
    once: 'ഒരിക്കൽ',
    again: 'വീണ്ടും',
    here: 'ഇവിടെ',
    there: 'അവിടെ',
    now: 'ഇപ്പോൾ',
    then: 'തുടർന്ന്',
    very: 'വളരെ',
    just: 'വെറും',
    only: 'മാത്രം',
    even: 'പോലും',
    still: 'ഇപ്പോഴും',
    also: 'കൂടാതെ',
    too: 'കൂടുതൽ',
    into: 'ഉള്ളിലേക്ക്',
    out: 'പുറത്ത്',
    up: 'മുകളിലേക്ക്',
    down: 'താഴേക്ക്',
    over: 'മുകളിലൂടെ',
    under: 'താഴെ',
    around: 'ചുറ്റും',
    away: 'ദൂരെ',
    back: 'തിരികെ',
    before: 'മുമ്പ്',
    after: 'ശേഷം',
    between: 'ഇടയിൽ',
    through: 'വഴി',
    across: 'കുറുകെ',
    move: 'താമസം മാറുക',
    moved: 'താമസം മാറി',
    moving: 'താമസം മാറുന്ന',
    month: 'മാസം',
    months: 'മാസങ്ങൾ',
    neighbourhood: 'അയൽപക്കം',
    neighborhood: 'അയൽപക്കം',
    dare: 'ധൈര്യപ്പെടുക',
    dared: 'ധൈര്യപ്പെട്ടു',
    own: 'സ്വന്തമാക്കുക',
    owned: 'സ്വന്തമാക്കി',
    especially: 'പ്രത്യേകിച്ച്',
    sign: 'അടയാളം',
    witch: 'മാന്ത്രികക്കാരി',
    heks: 'മാന്ത്രികക്കാരി',
    coloured: 'വർണ്ണവിഭാഗത്തിൽപ്പെട്ട',
    colored: 'വർണ്ണവിഭാഗത്തിൽപ്പെട്ട',
    okay: 'ശരി',
    grown: 'വളർന്ന',
    let: 'അനുവദിക്കുക',
    roam: 'ചുറ്റിനടക്കുക',
    roaming: 'ചുറ്റിനടക്കുന്ന',
    terrible: 'ഭീകരമായ',
    happen: 'സംഭവിക്കുക',
    happened: 'സംഭവിച്ചു',
    kill: 'കൊല്ലുക',
    killed: 'കൊല്ലപ്പെട്ടു',
    front: 'മുൻഭാഗം',
    write: 'എഴുതുക',
    wrote: 'എഴുതി',
    written: 'എഴുതിയ',
    afrikaans: 'ആഫ്രിക്കൻസ് ഭാഷ',
    break: 'ഇടവേള',
    pet: 'വളർത്തുമൃഗം',
    pets: 'വളർത്തുമൃഗങ്ങൾ',
    while: 'സമയം',
    almost: 'മിക്കവാറും',
    poor: 'ദരിദ്രമായ',
    matter: 'കാര്യം',
    treat: 'പെരുമാറുക',
    member: 'അംഗം',
    members: 'അംഗങ്ങൾ',
    protection: 'സംരക്ഷണം',
    alarm: 'മുന്നറിയിപ്പ് സംവിധാനം',
    system: 'സംവിധാനം',
    buy: 'വാങ്ങുക',
    bought: 'വാങ്ങി',
    keep: 'സൂക്ഷിക്കുക',
    kept: 'സൂക്ഷിച്ചു',
    trait: 'സ്വഭാവസവിശേഷത',
    traits: 'സ്വഭാവസവിശേഷതകൾ',
    stripe: 'വര',
    stripes: 'വരകൾ',
    tiger: 'കടുവ',
    vicious: 'ക്രൂരമായ',
    danger: 'അപകടം',
    spot: 'പുള്ളി',
    spots: 'പുള്ളികൾ',
    spotty: 'സ്പോട്ടി',
    lady: 'സ്ത്രീ',
    work: 'ജോലി',
    offer: 'നൽകുക',
    offered: 'നൽകി',
    sister: 'സഹോദരി',
    sisters: 'സഹോദരിമാർ',
    hate: 'വെറുക്കുക',
    hated: 'വെറുത്തു',
    fight: 'വഴക്കിടുക',
    strange: 'വിചിത്രമായ',
    relationship: 'ബന്ധം',
    clean: 'വൃത്തിയുള്ള',
    line: 'രേഖ',
    lines: 'രേഖകൾ',
    face: 'മുഖം',
    perfect: 'തികഞ്ഞ',
    bull: 'ബുൾ',
    terrier: 'ടെറിയർ',
    weird: 'വിചിത്രമായ',
    scruffy: 'അലസമായ',
    smart: 'മിടുക്കനായ',
    whereas: 'എന്നാൽ',
    right: 'ശരിയായ',
    run: 'ഓടുക',
    ran: 'ഓടി',
    get: 'ലഭിക്കുക',
    got: 'ലഭിച്ചു',
    turn: 'തിരിയുക',
    turned: 'തിരിഞ്ഞു',
    trying: 'ശ്രമിക്കുന്ന',
    push: 'തള്ളുക',
    pushed: 'തള്ളി',
    fall: 'വീഴുക',
    fell: 'വീണു',
    broke: 'ഒടിഞ്ഞു',
    spine: 'നട്ടെല്ല്',
    examine: 'പരിശോധിക്കുക',
    examining: 'പരിശോധിച്ച ശേഷം',
    news: 'വാർത്ത',
    stupid: 'വിഡ്ഢിത്തമുള്ള',
    realise: 'തിരിച്ചറിയുക',
    realised: 'തിരിച്ചറിഞ്ഞു',
    whole: 'മുഴുവൻ',
    somehow: 'എങ്ങനെയോ',
    hearing: 'കേൾവിശക്തിയുള്ള',
    dodgy: 'തകരാറുള്ള',
    raise: 'വളർത്തുക',
    raised: 'വളർത്തി',
    sleep: 'ഉറങ്ങുക',
    slept: 'ഉറങ്ങി',
    bed: 'കിടക്ക',
    trick: 'തന്ത്രം',
    tricks: 'തന്ത്രങ്ങൾ',
    super: 'വളരെ ഉയർന്ന',
    hold: 'പിടിക്കുക',
    held: 'പിടിച്ചു',
    piece: 'കഷ്ണം',
    food: 'ഭക്ഷണം',
    above: 'മുകളിൽ',
    head: 'തല',
    leap: 'ചാടുക',
    grab: 'പിടിച്ചെടുക്കുക',
    social: 'സാമൂഹിക',
    media: 'മാധ്യമങ്ങൾ',
    rascal: 'കുസൃതിക്കുടുക്ക',
    backyard: 'പിൻമുറ്റം',
    enclose: 'ചുറ്റിവളയ്ക്കുക',
    enclosed: 'ചുറ്റിവളച്ച',
    foot: 'അടി',
    feet: 'അടി',
    sit: 'ഇരിക്കുക',
    sat: 'ഇരുന്നു',
    wait: 'കാത്തിരിക്കുക',
    waiting: 'കാത്തിരിക്കുന്ന',
    confuse: 'ആശയക്കുഴപ്പത്തിലാക്കുക',
    confused: 'ആശയക്കുഴപ്പത്തിലായ',
    open: 'തുറക്കുക',
    opening: 'തുറക്കുന്ന',
    occur: 'തോന്നുക',
    occurred: 'തോന്നി',
    actually: 'യഥാർത്ഥത്തിൽ',
    scale: 'കയറുക',
    scaling: 'കയറുന്ന',
    leave: 'പുറപ്പെടുക',
    left: 'പുറപ്പെട്ടു',
    catch: 'കയ്യോടെ പിടിക്കുക',
    caught: 'കയ്യോടെ പിടികൂടി',
    school: 'സ്കൂൾ',
    holiday: 'അവധി',
    holidays: 'അവധിദിനങ്ങൾ',
    room: 'മുറി',
    hear: 'കേൾക്കുക',
    heard: 'കേട്ടു',
    bark: 'കുരയ്ക്കുക',
    barking: 'കുരയ്ക്കുന്ന',
    scamper: 'വേഗത്തിൽ ഓടിക്കയറുക',
    scampered: 'വേഗത്തിൽ ഓടിക്കയറി',
    couple: 'രണ്ട്',
    believe: 'വിശ്വസിക്കുക',
    grabbed: 'എടുത്തു',
    bicycle: 'സൈക്കിൾ',
    bike: 'സൈക്കിൾ',
    follow: 'പിന്തുടരുക',
    followed: 'പിന്തുടർന്നു',
    way: 'വഴി',
    street: 'തെരുവ്',
    streets: 'തെരുവുകൾ',
    part: 'ഭാഗം',
    ring: 'അടിക്കുക',
    rang: 'അടിച്ചു',
    doorbell: 'കോളിംഗ് ബെൽ',
    answer: 'വാതിൽ തുറക്കുക',
    answered: 'വാതിൽ തുറന്നു',
    walk: 'നടക്കുക',
    walked: 'നടന്നു',
    stand: 'നിൽക്കുക',
    stood: 'നിന്നു',
    inside: 'ഉള്ളിൽ',
    course: 'തീർച്ചയായും',
    respond: 'പ്രതികരിക്കുക',
    responded: 'പ്രതികരിച്ചു',
    curse: 'ചീത്ത പറയുക',
    cursing: 'ചീത്ത പറഞ്ഞുകൊണ്ട്',
    steal: 'മോഷ്ടിക്കുക',
    stealing: 'മോഷ്ടിക്കുന്നത്',
    beg: 'കെഞ്ചുക',
    begged: 'കെഞ്ചി',
    plea: 'അപേക്ഷ',
    pleas: 'അപേക്ഷകൾ',
    race: 'കുതിച്ചുപായുക',
    raced: 'കുതിച്ചുപാഞ്ഞു',
    tear: 'കണ്ണുനീർ',
    tears: 'കണ്ണുനീർ',
    running: 'ഒഴുകുന്ന',
    act: 'പെരുമാറുക',
    acting: 'പെരുമാറുന്ന',
    spend: 'ചെലവഴിക്കുക',
    spent: 'ചെലവഴിച്ചു',
    heartbroken: 'ഹൃദയം തകർന്ന',
    lock: 'പൂട്ടുക',
    locked: 'പൂട്ടി',
    normally: 'സാധാരണയായി',
    fence: 'വേലി',
    kidnap: 'തട്ടിക്കൊണ്ടുപോകുക',
    kidnapped: 'തട്ടിക്കൊണ്ടുപോയി',
    confront: 'നേരിട്ട് ചോദിക്കുക',
    confronted: 'നേരിട്ട് ചോദിച്ചു',
    lie: 'നുണ പറയുക',
    lied: 'നുണ പറഞ്ഞു',
    evidence: 'തെളിവ്',
    picture: 'ചിത്രം',
    pictures: 'ചിത്രങ്ങൾ',
    certificate: 'സർട്ടിഫിക്കറ്റ്',
    certificates: 'സർട്ടിഫിക്കറ്റുകൾ',
    lose: 'നഷ്ടപ്പെടുക',
    losing: 'നഷ്ടപ്പെടുന്ന',
    patience: 'ക്ഷമ',
    stop: 'നിർത്തുക',
    calm: 'ശാന്തമാവുക',
    gather: 'ശേഖരിക്കുക',
    gathered: 'ശേഖരിച്ചു',
    documentation: 'രേഖകൾ',
    bring: 'കൊണ്ടുവരിക',
    brought: 'കൊണ്ടുവന്നു',
    proof: 'തെളിവ്',
    show: 'കാണിക്കുക',
    showed: 'കാണിച്ചു',
    information: 'വിവരം',
    finally: 'ഒടുവിൽ',
    hundred: 'നൂറ്',
    rand: 'റാണ്ട്',
    fine: 'ശരി',
    money: 'പണം',
    watch: 'കാണുക',
    sell: 'വിൽക്കുക',
    start: 'തുടങ്ങുക',
    started: 'തുടങ്ങി',
    care: 'ശ്രദ്ധിക്കുക',
    sob: 'ഏങ്ങലടിച്ചു കരയുക',
    sobbed: 'ഏങ്ങലടിച്ചു കരഞ്ഞു',
    whine: 'പരാതിപ്പെടുക',
    whining: 'പരാതി പറയുന്നത്',
    hurt: 'വേദനിപ്പിക്കുക',
    cost: 'ചെലവ്',
    heartbreak: 'ഹൃദയഭേദകം',
    betray: 'വഞ്ചിക്കുക',
    betrayed: 'വഞ്ചിച്ചു',
    valuable: 'വിലപ്പെട്ട',
    lesson: 'പാഠം',
    hard: 'കഠിനമായ',
    understanding: 'മനസ്സിലാക്കൽ',
    cheating: 'വഞ്ചിക്കുകയായിരുന്നു',
    merely: 'കേവലം',
    fullest: 'പൂർണ്ണമായി',
    until: 'വരെ',
    affect: 'ബാധിക്കുക',
    affected: 'ബാധിച്ചു',
    malicious: 'ദുഷ്ടലാക്കുള്ള',
    intent: 'ഉദ്ദേശ്യം',
    experience: 'അനുഭവം',
    shape: 'രൂപപ്പെടുത്തുക',
    shaped: 'രൂപപ്പെടുത്തി',
    rest: 'ബാക്കി',
    lucky: 'ഭാഗ്യവാനായ',
    adult: 'മുതിർന്ന വ്യക്തി',
    adults: 'മുതിർന്നവർ',
    wrestle: 'മല്ലടിക്കുക',
    feeling: 'വികാരം',
    feelings: 'വികാരങ്ങൾ',
    betrayal: 'വഞ്ചന',
    angry: 'കോപാകുലരായ',
    talk: 'സംസാരിക്കുക',
    talking: 'സംസാരിക്കുന്നു',
    cheated: 'വഞ്ചിക്കപ്പെട്ട',
    poetry: 'കവിത',
    prose: 'ഗദ്യം',
    story: 'കഥ',
    chapter: 'അധ്യായം',
    unit: 'യൂണിറ്റ്',
    eden: 'ഈഡൻ',
    park: 'പാർക്ക്',
    creatures: 'ജീവികൾ',
    creature: 'ജീവി',
    wouldn: 'കഴിയില്ല',
    "wouldn't": 'കഴിയില്ല',
    t: 'അല്ല',
    hello: 'ഹലോ',
    since: 'കാരണം',
    d: 'ആകുമായിരുന്നു',
    during: 'സമയത്ത്',
    names: 'പേരുകൾ',
    if: 'എങ്കിൽ',
    s: 'ആണ്',
    happiest: 'ഏറ്റവും സന്തോഷമുള്ള',
    nose: 'മൂക്ക്',
    eventually: 'ഒടുവിൽ',
    other: 'മറ്റേ',
    would: 'ചെയ്യുമായിരുന്നു',
    least: 'കുറഞ്ഞപക്ഷം',
    whenever: 'എപ്പോഴെല്ലാം',
    put: 'വയ്ക്കുക',
    must: 'തീർച്ചയായും',
    didn: 'ഇല്ലായിരുന്നു',
    lives: 'ജീവിതങ്ങൾ',
    telling: 'പറഞ്ഞുകൊണ്ടിരിക്കുന്ന',
    helping: 'സഹായിക്കുന്ന',
    potty: 'ശുചിമുറി',
    trained: 'പരിശീലിപ്പിച്ചു',
    thing: 'കാര്യം',
    emotions: 'വികാരങ്ങൾ',
    could: 'കഴിയും',
    sorts: 'തരങ്ങൾ',
    mean: 'അർത്ഥമാക്കുക',
    which: 'ഏത്',
    sitting: 'ഇരിക്കുന്ന',
    outside: 'പുറത്ത്',
    going: 'പോകുന്ന',
    exactly: 'കൃത്യമായി',
    happening: 'സംഭവിക്കുന്നത്',
    because: 'കാരണം',
    another: 'മറ്റൊരു',
    hell: 'നരകം',
    may: 'കഴിയുമോ',
    yeah: 'അതെ',
    whoa: 'ഹേയ്',
    doesn: 'ഇല്ല',
    about: 'കുറിച്ച്',
    doing: 'ചെയ്യുന്നു',
    onto: 'മുകളിലേക്ക്',
    coming: 'വരുന്ന',
    decided: 'തീരുമാനിച്ചു',
    woman: 'സ്ത്രീ',
    wasn: 'ആയിരുന്നില്ല',
    budging: 'വഴങ്ങുന്ന',
    ever: 'എപ്പോഴെങ്കിലും',
    such: 'ഇത്തരം',
    age: 'പ്രായം',
    drink: 'പാനീയം',
    received: 'ലഭിച്ചു',
    withdrew: 'ഒതുങ്ങി',
    silence: 'നിശബ്ദത',
    snakes: 'പാമ്പുകൾ',
    snake: 'പാമ്പ്',
    among: 'ഇടയിൽ',
    books: 'പുസ്തകങ്ങൾ',
    book: 'പുസ്തകം',
    read: 'വായിക്കുക',
    blood: 'രക്തം',
    cold: 'തണുത്ത',
    often: 'പലപ്പോഴും',
    peer: 'എത്തിനോക്കുക',
    blind: 'അന്ധമായ',
    eyes: 'കണ്ണുകൾ',
    eye: 'കണ്ണ്',
    windows: 'ജനാലകൾ',
    listen: 'കേൾക്കുക',
    frozen: 'തണുത്തുറഞ്ഞ',
    air: 'വായു',
    wild: 'കടുത്ത',
    pick: 'എടുക്കുക',
    armful: 'ഒരു പിടി',
    darkness: 'ഇരുട്ട്',
    behind: 'പിന്നിൽ',
    bedroom: 'കിടപ്പുമുറി',
    door: 'വാതിൽ',
    brooding: 'ദുഃഖിച്ചിരിക്കുന്ന',
    ship: 'കപ്പൽ',
    sailed: 'സഞ്ചരിച്ചു',
    wide: 'വിശാലമായ',
    gentle: 'ഇളം',
    changing: 'മാറിക്കൊണ്ടിരിക്കുന്ന',
    horizon: 'ചക്രവാളം',
    quiet: 'ശാന്തമായ',
    courage: 'ധൈര്യം',
    crew: 'ജീവനക്കാർ',
    storm: 'കൊടുങ്കാറ്റ്',
    duty: 'കടമ',
    guided: 'നയിച്ചു',
    step: 'ചുവട്',
    aboard: 'കപ്പലിൽ',
    ranaganji: 'റാണാഘഞ്ചി',
    serang: 'സെറാങ്',
    grandmother: 'മുത്തശ്ശി',
    far: 'ദൂരെ',
    away: 'അകലെ',
    memoir: 'ഓർമ്മക്കുറിപ്പ്',
    early: 'ആദ്യകാല',
    freedom: 'സ്വാതന്ത്ര്യം',
    tragic: 'ദാരുണമായ',
    accident: 'അപകടം',
    leaving: 'അവശേഷിപ്പിച്ച്',
    memory: 'ഓർമ്മ',
    loyalty: 'വിശ്വസ്തത',
    childhood: 'കുട്ടിക്കാലം',
    affection: 'സ്നേഹം',
    poignant: 'ഹൃദയസ്പർശിയായ',
    ancestral: 'പൂർവ്വിക',
    warmth: 'ഊഷ്മളത',
    tribute: 'ആദരാഞ്ജലി',
    selfless: 'നിസ്വാർത്ഥനായ',
    dignity: 'അന്തസ്സ്',
    passengers: 'യാത്രക്കാർ',
    smallpox: 'വസൂരി',
    crisis: 'പ്രതിസന്ധി',
    angel: 'മാലാഖ',
    disguise: 'വേഷപ്രച്ഛന്നം',
    draught: 'ഒരു കവിൾ',
    kindness: 'ദയ',
    ozymandias: 'ഒസിമാൻഡിയാസ്',
    classic: 'ക്ലാസിക്',
    cars: 'കാറുകൾ',
    wheels: 'ചക്രങ്ങൾ',
    retrieved: 'വീണ്ടെടുത്ത',
    reformation: 'മാനസാന്തരം',
    women: 'സ്ത്രീകൾ',
    woman: 'സ്ത്രീ',
    window: 'ജാലകം',
    blurred: 'മങ്ങിയ',
    wonderful: 'അത്ഭുതകരമായ',
    empty: 'ശൂന്യമായ',
    apartment: 'അപ്പാർട്ട്മെന്റ്',
    radha: 'രാധ',
    graveyard: 'ശ്മശാനം',
    ships: 'കപ്പലുകൾ',
    trouble: 'പ്രശ്നം',
    eggs: 'മുട്ടകൾ',
    designing: 'രൂപകല്പന ചെയ്യൽ',
    dreams: 'സ്വപ്നങ്ങൾ',
    barack: 'ബരാക്',
    obama: 'ഒബാമ',
    louis: 'ലൂയിസ്',
    armstrong: 'ആംസ്ട്രോങ്',
    henry: 'ഹെൻറി',
    shelley: 'ഷെല്ലി',
    szymborska: 'സിംബോർസ്ക',
    king: 'രാജാവ്',
    kings: 'രാജാക്കന്മാർ',
    statue: 'പ്രതിമ',
    desert: 'മരുഭൂമി',
    sands: 'മണലുകൾ',
    ruins: 'അവശിഷ്ടങ്ങൾ',
    power: 'ശക്തി',
    pride: 'അഹങ്കാരം',
    command: 'ആജ്ഞ',
    sculptor: 'ശില്പി',
    carved: 'കൊത്തിയെടുത്ത',
    passions: 'വികാരങ്ങൾ',
    survive: 'നിലനിൽക്കുക',
    survives: 'നിലനിൽക്കുന്നു',
    pedestal: 'പീഠം',
    mighty: 'ശക്തനായ',
    despair: 'നിരാശ',
    boundless: 'അതിരില്ലാത്ത',
    bare: 'ശൂന്യമായ',
    lone: 'ഏകാകിയായ',
    level: 'നിരപ്പായ',
    stretch: 'വിസ്തൃതി',
    safe: 'സുരക്ഷിതമായ',
    peaceful: 'ശാന്തമായ',
    treehouse: 'മരക്കൊമ്പിലെ വീട്',
    quarry: 'പാറമട',
    noise: 'ബഹളം',
    dust: 'പൊടി',
    unhappy: 'സന്തോഷമില്ലാത്ത',
    wake: 'ഉണരുക',
    possibilities: 'സാധ്യതകൾ',
    coffee: 'കാപ്പി',
    cake: 'കേക്ക്',
    ripe: 'പഴുത്ത',
    peaches: 'പീച്ച് പഴങ്ങൾ',
    floor: 'തറ',
    swept: 'അടിച്ചുവാരിയ',
    soiled: 'അഴുക്കുപുരണ്ട',
    linen: 'തുണിത്തരങ്ങൾ',
    scratched: 'പോറലേറ്റ',
    records: 'റെക്കോർഡുകൾ',
    place: 'സ്ഥലം',
    large: 'വലിയ',
    enough: 'മതിയായ',
    contain: 'ഉൾക്കൊള്ളാൻ',
    shrug: 'തോളുയർത്തുക',
    raise: 'ഉയർത്തുക',
    hands: 'കൈകൾ',
    flows: 'ഒഴുകുന്നു',
    touch: 'തൊടുക',
    responsible: 'ഉത്തരവാദി',
    credit: 'അവകാശവാദം',
    continues: 'തുടരുന്നു',
    share: 'പങ്കുവയ്ക്കുക',
    known: 'അറിയപ്പെടുക',
    difficult: 'ബുദ്ധിമുട്ടുള്ള',
    sadness: 'സങ്കടം',
    rub: 'ഉരസുക',
    against: 'എതിരെ',
    wound: 'മുറിവ്',
    tend: 'പരിചരിക്കുക',
    lotion: 'ലോഷൻ',
    cloth: 'തുണി',
    falls: 'വീഴുന്നു',
    pieces: 'കഷണങ്ങൾ',
    pick: 'പെറുക്കിയെടുക്കുക',
    ticket: 'ടിക്കറ്റ്',
    stubs: 'കുറ്റികൾ',
    change: 'ചില്ലറ',
    floats: 'ഒഴുകിനടക്കുന്നു',
    hold: 'പിടിച്ചുനിർത്തുക',
    lands: 'ഇറങ്ങുന്നു',
    roof: 'മേൽക്കൂര',
    singing: 'പാടിക്കൊണ്ട്',
    disappears: 'അപ്രത്യക്ഷമാകുന്നു',
    wants: 'ആഗ്രഹിക്കുന്നു',
    either: 'രണ്ടായാലും',
    imagination: 'ഭാവന',
    creativity: 'സർഗ്ഗാത്മകത',
    nell: 'നെൽ',
    grandfather: 'മുത്തച്ഛൻ',
    london: 'ലണ്ടൻ',
    escape: 'രക്ഷപ്പെടുക',
    threat: 'ഭീഷണി',
    cruel: 'ക്രൂരമായ',
    moneylenders: 'പണമിടപാടുകാർ',
    plunged: 'തള്ളിവിട്ടു',
    debt: 'കടം',
    journey: 'യാത്ര',
    unplanned: 'മുൻകൂട്ടി ആസൂത്രണം ചെയ്യാത്ത',
    outcome: 'ഫലം',
    uncertain: 'അനിശ്ചിതത്വമുള്ള',
    although: 'എങ്കിലും',
    driven: 'നയിക്കപ്പെട്ട',
    fear: 'ഭയം',
    countryside: 'ഗ്രാമപ്രദേശം',
    husband: 'ഭർത്താവ്',
    mile: 'മൈൽ',
    dear: 'പ്രിയപ്പെട്ട',
    hastily: 'തിടുക്കത്തിൽ',
    urging: 'പ്രേരിപ്പിച്ചുകൊണ്ട്',
    signs: 'ആംഗ്യങ്ങൾ',
    further: 'കൂടുതൽ ദൂരെ',
    darling: 'പ്രിയപ്പെട്ടവളേ',
    walk: 'നടക്കുക',
    midnight: 'അർദ്ധരാത്രി',
    barn: 'കളപ്പുര',
    hard: 'അടുത്ത്',
    by: 'സമീപം',
    master: 'യജമാനൻ',
    travellers: 'യാത്രക്കാർ',
    lodgings: 'താമസസ്ഥലങ്ങൾ',
    excuse: 'ക്ഷമിക്കുക',
    seem: 'തോന്നുന്നു',
    tired: 'ക്ഷീണിതർ',
    unless: 'അല്ലെങ്കിൽ',
    anxious: 'വ്യഗ്രതയുള്ള',
    returned: 'മറുപടി പറഞ്ഞു',
    fretfully: 'അസ്വസ്ഥതയോടെ',
    pray: 'ദയവായി',
    indeed: 'തീർച്ചയായും',
    yielding: 'വഴങ്ങിക്കൊണ്ട്',
    restless: 'അശാന്തമായ',
    wish: 'ആഗ്രഹം',
    thank: 'നന്ദി പറയുക',
    soon: 'വേഗം',
    quite: 'തീർത്തും',
    ready: 'തയ്യാറാണ്',
    observed: 'ശ്രദ്ധിച്ചു',
    young: 'കൊച്ചു',
    wanderer: 'സഞ്ചാരി',
    gait: 'നടത്തം',
    foot: 'പാദം',
    feet: 'പാദങ്ങൾ',
    blistered: 'കുമിള വന്ന',
    sore: 'വേദനയുള്ള',
    suffer: 'അനുവദിക്കുക',
    washed: 'കഴുകി',
    applied: 'പുരട്ടി',
    simple: 'ലളിതമായ',
    remedy: 'പ്രതിവിധി',
    carefully: 'ശ്രദ്ധയോടെ',
    gentle: 'മൃദുവായ',
    hand: 'കൈ',
    rough: 'പരുക്കനായ',
    grained: 'തരികളുള്ള',
    whole: 'മുഴുവൻ',
    standing: 'നിൽക്കുന്നു',
    road: 'റോഡ്',
    watching: 'നോക്കിക്കാണുന്നു',
    waves: 'കൈവീശലുകൾ',
    cheering: 'പ്രോത്സാഹിപ്പിക്കുന്ന',
    nods: 'തലയാട്ടലുകൾ',
    side: 'ഭാഗം',
    parted: 'പിരിഞ്ഞു',
    company: 'കൂട്ടുകെട്ട്',
    trudged: 'കഷ്ടപ്പെട്ട് നടന്നു',
    forward: 'മുന്നോട്ട്',
    slowly: 'പതുക്കെ',
    painfully: 'വേദനയോടെ',
    sound: 'ശബ്ദം',
    behind: 'പിന്നിൽ',
    looking: 'നോക്കുമ്പോൾ',
    round: 'ചുറ്റും',
    empty: 'ഒഴിഞ്ഞ',
    cart: 'വണ്ടി',
    approaching: 'അടുത്തുവരുന്നു',
    pretty: 'നല്ലവണ്ണം',
    briskly: 'വേഗത്തിൽ',
    driver: 'ഡ്രൈവർ',
    stopped: 'നിർത്തി',
    horse: 'കുതിര',
    earnestly: 'തീവ്രമായി',
    cottage: 'കുടിൽ',
    yonder: 'അകലെ',
    replied: 'മറുപടി നൽകി',
    sir: 'സർ',
    asked: 'ചോദിച്ചു',
    relief: 'ആശ്വാസം',
    fatigued: 'തളർന്നിരുന്നു',
    scarcely: 'കഷ്ടിച്ച്',
    crawl: 'ഇഴയുക',
    jolting: 'കുലുങ്ങുന്ന',
    luxurious: 'ആഡംബരപൂർണ്ണമായ',
    carriage: 'വാഹനം',
    ride: 'യാത്ര',
    delicious: 'ഹൃദ്യമായ',
    settled: 'സൗകര്യമായി ഇരുന്നു',
    heap: 'കൂമ്പാരം',
    straw: 'വൈക്കോൽ',
    corner: 'മൂല',
    asleep: 'ഉറക്കത്തിൽ',
    awakened: 'ഉണർന്നു',
    stopping: 'നിർത്തൽ',
    bye: 'ഉപ',
    lane: 'ഇടവഴി',
    kindly: 'ദയയോടെ',
    got: 'ഇറങ്ങി',
    pointing: 'ചൂണ്ടിക്കാണിച്ചുകൊണ്ട്',
    distance: 'ദൂരം',
    town: 'പട്ടണം',
    lay: 'സ്ഥിതിചെയ്യുന്നു',
    path: 'പാത',
    leading: 'നയിക്കുന്ന',
    churchyard: 'പള്ളിപ്പറമ്പ്',
    accordingly: 'അതനുസ
     (function () {
  'use strict';

  // State container managing active view, filters, audio synthesis, and selected vocabulary
  const state = {
    activeView: 'home',
    selectedChapterId: null,
    selectedGenre: 'ALL',
    searchQuery: '',
    soundEnabled: true,
    fullReadEnabled: true,
    isSpeaking: false,
    speakingMode: null,
    activeSentenceIndex: null,
    availableVoices: [],
  };

  // Word-level Malayalam vocabulary map
  const WORD_ML_MAP = {
    cat: 'പൂച്ച',
    cats: 'പൂച്ചകൾ',
    die: 'മരിക്കുക',
    cant: 'കഴിയില്ല',
    do: 'ചെയ്യുക',
    that: 'ആ',
    to: 'ലേക്ക്',
    a: 'ഒരു',
    since: 'കാരണം',
    what: 'എന്ത്',
    can: 'കഴിയും',
    in: 'ഉള്ളിൽ',
    an: 'ഒരു',
    empty: 'ശൂന്യമായ',
    apartment: 'അപ്പാർട്ട്മെന്റ്',
    climb: 'കയറുക',
    the: 'ആ',
    walls: 'ചുമരുകൾ',
    rub: 'ഉരസുക',
    up: 'മുകളിലേക്ക്',
    against: 'നേരെ',
    furniture: 'ഫർണിച്ചർ',
    nothing: 'ഒന്നുമില്ല',
    seems: 'തോന്നുന്നു',
    different: 'വ്യത്യസ്തമായി',
    here: 'ഇവിടെ',
    but: 'എന്നാൽ',
    is: 'ആണ്',
    same: 'ഒരേപോലെ',
    has: 'ഉണ്ട്',
    been: 'ആയിരിക്കുന്നു',
    moved: 'മാറ്റിയിരിക്കുന്നു',
    theres: 'ഉണ്ട്',
    more: 'കൂടുതൽ',
    space: 'സ്ഥലം',
    and: 'കൂടാതെ',
    at: 'അടുത്ത്',
    nighttime: 'രാത്രിയിൽ',
    no: 'ഇല്ല',
    lamps: 'വിളക്കുകൾ',
    are: 'ആണ്',
    lit: 'തെളിച്ചിരിക്കുന്നത്',
    footsteps: 'കാൽവെയ്പ്പുകൾ',
    on: 'മുകളിൽ',
    staircase: 'ഗോവണിപ്പടി',
    theyre: 'അവ',
    new: 'പുതിയ',
    ones: 'എണ്ണമാണ്',
    hand: 'കൈ',
    puts: 'വയ്ക്കുന്നത്',
    fish: 'മത്സ്യം',
    saucer: 'സോസറിൽ',
    changed: 'മാറിയിരിക്കുന്നു',
    too: 'കൂടി',
    something: 'എന്തോ ഒന്ന്',
    doesnt: 'ഇല്ല',
    start: 'ആരംഭിക്കുന്നത്',
    its: 'അതിന്റെ',
    usual: 'പതിവ്',
    time: 'സമയം',
    wislawa: 'വിസ്ലാവ',
    szymborska: 'സിംബോർസ്ക',
    happen: 'സംഭവിക്കുന്നു',
    as: 'പോലെ',
    it: 'അത്',
    should: 'വേണം',
    someone: 'ആരോ ഒരാൾ',
    was: 'ആയിരുന്നു',
    always: 'എപ്പോഴും',
    then: 'തുടർന്ന്',
    suddenly: 'പെട്ടെന്ന്',
    disappeared: 'അപ്രത്യക്ഷമായി',
    stubbornly: 'വാശിയോടെ',
    stays: 'നിൽക്കുന്നു',
    every: 'ഓരോ',
    closet: 'അലമാരയും',
    examined: 'പരിശോധിച്ചു',
    shelf: 'തട്ടും',
    explored: 'അന്വേഷിച്ചു',
    excavations: 'ഉത്ഖനനങ്ങൾ',
    under: 'താഴെ',
    carpet: 'പരവതാനിക്ക്',
    turned: 'നൽകി',
    commandment: 'കല്പന',
    even: 'പോലും',
    broken: 'ലംഘിക്കപ്പെട്ടു',
    papers: 'കടലാസുകൾ',
    scattered: 'ചിതറിക്കിടക്കുന്നു',
    everywhere: 'എല്ലായിടത്തും',
    remains: 'ബാക്കിയുള്ളത്',
    just: 'കേവലം',
    sleep: 'ഉറങ്ങുക',
    wait: 'കാത്തിരിക്കുക',
    till: 'വരെ',
    he: 'അവൻ',
    turns: 'വരും',
    let: 'അനുവദിക്കുക',
    him: 'അവനെ',
    show: 'കാണിക്കാൻ',
    his: 'അവന്റെ',
    face: 'മുഖം',
    will: 'ആകും',
    ever: 'എപ്പോഴെങ്കിലും',
    get: 'ലഭിക്കുക',
    lesson: 'പാഠം',
    not: 'അല്ല',
    sidle: 'ചരിഞ്ഞുനടക്കുക',
    towards: 'നേരെ',
    if: 'എങ്കിൽ',
    unwilling: 'മനസ്സില്ലായ്മയോടെ',
    so: 'അത്രയധികം',
    slow: 'പതുക്കെ',
    visibly: 'വ്യക്തമായി',
    offended: 'പിണങ്ങിയ',
    paws: 'കാൽപ്പാടുകളിൽ',
    leaps: 'ചാട്ടങ്ങളോ',
    or: 'അല്ലെങ്കിൽ',
    squeals: 'ശബ്ദങ്ങളോ',
    least: 'കുറഞ്ഞപക്ഷം',
    stop: 'സ്റ്റോപ്പ്',
    delighted: 'സന്തോഷത്തിലായിരുന്നു',
    see: 'കാണാൻ',
    story: 'കഥ',
    begins: 'ആരംഭിക്കുന്നു',
    age: 'പ്രായം',
    became: 'മാറി',
    world: 'ലോക',
    chess: 'ചെസ്സ്',
    champion: 'ചാമ്പ്യൻ',
    beating: 'തോൽപ്പിച്ച്',
    anatoly: 'അനറ്റോളി',
    karpov: 'കാർപോവ്',
    earlier: 'നേരത്തെ',
    year: 'വർഷം',
    played: 'കളിച്ചു',
    called: 'വിളിക്കപ്പെടുന്ന',
    simultaneous: 'ഒരേസമയ',
    exhibition: 'പ്രദർശനം',
    against: 'എതിരെ',
    best: 'മികച്ച',
    playing: 'കളിക്കുന്ന',
    machines: 'യന്ത്രങ്ങൾ',
    hamburg: 'ഹാംബർഗ്',
    germany: 'ജർമ്മനി',
    won: 'വിജയിച്ചു',
    games: 'കളികൾ',
    considered: 'കണക്കാക്കപ്പെട്ടിരുന്നില്ല',
    much: 'വലിയ',
    surprise: 'അത്ഭുതം',
    could: 'കഴിയുമായിരുന്നു',
    beat: 'തോൽപ്പിക്കാൻ',
    computers: 'കമ്പ്യൂട്ടറുകളെ',
    same: 'ഒരേ',
    me: 'എന്നെ സംബന്ധിച്ച്',
    golden: 'സുവർണ്ണ',
    were: 'ആയിരുന്നു',
    weak: 'ദുർബലമായിരുന്നു',
    my: 'എന്റെ',
    hair: 'മുടി',
    strong: 'കരുത്തുള്ളതായിരുന്നു',
    twelve: 'പന്ത്രണ്ട്',
    years: 'വർഷങ്ങൾക്ക്',
    later: 'ശേഷം',
    fighting: 'പോരാടുകയായിരുന്നു',
    for: 'വേണ്ടി',
    life: 'ജീവൻ',
    match: 'മത്സരം',
    cover: 'മുഖചിത്രം',
    newsweek: 'ന്യൂസ്‌വീക്ക്',
    brain: 'തലച്ചോറിന്റെ',
    last: 'അവസാനത്തെ',
    stand: 'പോരാട്ടം',
    from: 'മുതൽ',
    mythology: 'പുരാണങ്ങൾ',
    science: 'സയൻസ്',
    fiction: 'ഫിക്ഷൻ',
    human: 'മനുഷ്യൻ',
    versus: 'നേർക്കുനേർ',
    machine: 'യന്ത്രം',
    often: 'പലപ്പോഴും',
    portrayed: 'ചിത്രീകരിക്കപ്പെട്ടിരിക്കുന്നത്',
    matter: 'കാര്യമായി',
    death: 'മരണം',
    john: 'ജോൺ',
    henry: 'ഹെൻറി',
    steel: 'ഉരുക്ക്',
    driving: 'അടിക്കുന്ന',
    man: 'മനുഷ്യൻ',
    nineteenth: 'പത്തൊൻപതാം',
    century: 'നൂറ്റാണ്ടിലെ',
    african: 'ആഫ്രിക്കൻ',
    american: 'അമേരിക്കൻ',
    folk: 'നാടോടി',
    legend: 'ഐതിഹ്യം',
    pitted: 'നിർത്തിയത്',
    race: 'മത്സരത്തിൽ',
    steam: 'ആവി',
    powered: 'ശക്തിയിൽ പ്രവർത്തിക്കുന്ന',
    hammer: 'ചുറ്റിക',
    bashing: 'തകർക്കുന്ന',
    tunnel: 'തുരങ്കം',
    through: 'വഴി',
    mountain: 'പർവ്വത',
    rock: 'പാറ',
    part: 'ഭാഗമാണ്',
    historical: 'ചരിത്രപരമായ',
    narrative: 'ആഖ്യാനത്തിന്റെ',
    pitting: 'എതിർനിർത്തുന്ന',
    humanity: 'മനുഷ്യരാശിയെ',
    technology: 'സാങ്കേതികവിദ്യയെ',
    this: 'ഈ',
    competitive: 'മത്സരസ്വഭാവമുള്ള',
    rhetoric: 'വാചാടോപം',
    standard: 'സാധാരണമാണ്',
    now: 'ഇപ്പോൾ',
    we: 'നമ്മൾ',
    fight: 'പോരാട്ടത്തിലാണ്',
    war: 'യുദ്ധത്തിലാണ്',
    jobs: 'ജോലികൾ',
    being: 'ആകുന്നു',
    killed: 'ഇല്ലാതാക്കപ്പെടുന്നു',
    off: 'ഇല്ലാതാകുന്നു',
    people: 'ജനങ്ങൾ',
    replaced: 'മാറ്റിസ്ഥാപിക്കപ്പെടുന്നു',
    they: 'അവർ',
    had: 'ഉണ്ടായിരുന്നു',
    vanished: 'അപ്രത്യക്ഷമായതുപോലെ',
    earth: 'ഭൂമിയിൽ നിന്ന്',
    enough: 'മതിയാകും',
    think: 'വിചാരിക്കാൻ',
    movies: 'സിനിമകൾ',
    like: 'പോലെയുള്ള',
    terminator: 'ടെർമിനേറ്റർ',
    matrix: 'മാട്രിക്സ്',
    nonfiction: 'യാഥാർത്ഥ്യമാണെന്ന്',
    there: 'അവിടെ',
    very: 'വളരെ',
    few: 'കുറച്ച്',
    instances: 'സന്ദർഭങ്ങളേ',
    arena: 'വേദിയുള്ളൂ',
    where: 'എവിടെ',
    body: 'ശരീരത്തിനും',
    mind: 'മനസ്സിനും',
    compete: 'മത്സരിക്കാൻ',
    equal: 'തുല്യമായ',
    terms: 'നിലയിൽ',
    with: 'ഒപ്പം',
    robot: 'റോബോട്ടിനോട്',
    actually: 'യഥാർത്ഥത്തിൽ',
    wish: 'ആഗ്രഹിക്കുന്നു',
    instead: 'പകരം',
    blessing: 'അനുഗ്രഹവും',
    curse: 'ശാപവുമായിരുന്നു',
    literally: 'അക്ഷരാർത്ഥത്തിൽ',
    become: 'മാറിയത്',
    proverbial: 'പ്രസിദ്ധമായ',
    competition: 'മത്സരത്തിലെ',
    everybody: 'എല്ലാവരും',
    still: 'ഇപ്പോഴും',
    talking: 'സംസാരിച്ചുകൊണ്ടിരിക്കുന്നത്',
    about: 'കുറിച്ച്',
    most: 'ഏറ്റവും',
    famous: 'പ്രശസ്തമായ',
    two: 'രണ്ട്',
    matches: 'മത്സരങ്ങൾ',
    ibm: 'ഐബിഎം',
    supercomputer: 'സൂപ്പർകമ്പ്യൂട്ടറായ',
    deep: 'ഡീപ്',
    blue: 'ബ്ലൂവിനെതിരെ',
    nobody: 'ആരും',
    remembers: 'ഓർക്കുന്നില്ല',
    first: 'ആദ്യത്തെ',
    philadelphia: 'ഫിലാഡെൽഫിയയിൽ',
    before: 'മുമ്പ്',
    losing: 'തോറ്റതിന്',
    rematch: 'റീമാച്ച്',
    following: 'അടുത്ത',
    new: 'ന്യൂ',
    york: 'യോർക്കിൽ',
    guess: 'ഊഹിക്കുന്നു',
    fair: 'ന്യായമാണെന്ന്',
    day: 'ദിവസമില്ല',
    history: 'ചരിത്രത്തിൽ',
    special: 'പ്രത്യേക',
    calendar: 'കലണ്ടറിൽ',
    entry: 'കുറിപ്പില്ല',
    all: 'എല്ലാ',
    who: 'ആളുകൾക്കും',
    failed: 'പരാജയപ്പെട്ട',
    mt: 'മൗണ്ട്',
    everest: 'എവറസ്റ്റ്',
    sir: 'സർ',
    edmund: 'എഡ്മണ്ട്',
    hillary: 'ഹിലരിയും',
    tensing: 'ടെൻസിംഗ്',
    norgay: 'നോർഗെയും',
    made: 'എത്തിച്ചേരുന്നതിന്',
    top: 'മുകളിൽ',
    nineteen: 'പത്തൊൻപത്',
    ninety: 'തൊണ്ണൂറ്റി',
    seven: 'ഏഴിൽ',
    when: 'അപ്പോഴാണ്',
    finally: 'ഒടുവിൽ',
    came: 'എത്തിയത്',
    of: 'ന്റെ',
    reached: 'എത്തി',
    summit: 'കൊടുമുടിയിൽ',
    should: 'വേണം',
    say: 'പറയാൻ',
    course: 'തീർച്ചയായും',
    did: 'ചെയ്തു',
    creators: 'സ്രഷ്ടാക്കളാണ്',
    anantharaman: 'അനന്തരാമൻ',
    campbell: 'കാംബെൽ',
    hoane: 'ഹോൺ',
    hsu: 'ഹസു',
    hats: 'തൊപ്പികൾ',
    them: 'അവർക്ക്',
    triumph: 'വിജയവും',
    tend: 'പ്രവണതയുള്ള',
    forget: 'മറക്കാൻ',
    humans: 'മനുഷ്യർ',
    surpassed: 'മറികടക്കപ്പെടുമ്പോൾ',
    by: 'കൊണ്ട്',
    our: 'നമ്മുടെ',
    own: 'സ്വന്തം',
    creations: 'സൃഷ്ടികൾ',
    victorious: 'വിജയിയായി',
    intelligent: 'ബുദ്ധിയുള്ളതായിരുന്നോ',
    wasnt: 'ആയിരുന്നില്ല',
    way: 'രീതിയിൽ',
    alan: 'അലൻ',
    turing: 'ട്യൂറിംഗും',
    other: 'മറ്റു',
    founders: 'സ്ഥാപകരും',
    computer: 'കമ്പ്യൂട്ടർ',
    hoped: 'പ്രതീക്ഷിച്ച',
    out: 'തെളിഞ്ഞു',
    crunched: 'കണക്കുകൂട്ടാൻ കഴിയുമെന്ന്',
    brute: 'ബ്രൂട്ട്',
    force: 'ഫോഴ്സ്',
    once: 'ഒരിക്കൽ',
    hardware: 'ഹാർഡ്‌വെയർ',
    fast: 'വേഗതയുള്ളതായപ്പോൾ',
    algorithms: 'അൽഗോരിതങ്ങൾ',
    smart: 'മിടുക്കമായപ്പോൾ',
    definition: 'നിർവചനം അനുസരിച്ച്',
    output: 'ഔട്ട്പുട്ടിന്റെ',
    grandmaster: 'ഗ്രാൻഡ്മാസ്റ്റർ',
    level: 'നിലവാരത്തിലുള്ള',
    incredible: 'അവിശ്വസനീയമായ',
    speed: 'വേഗതയിലും',
    hundred: 'നൂറ്',
    million: 'ദശലക്ഷം',
    positions: 'നിലകൾ',
    per: 'ഓരോ',
    second: 'സെക്കൻഡിലും',
    method: 'രീതി',
    provided: 'നൽകിയില്ല',
    dreamed: 'സ്വപ്നം കണ്ട',
    insight: 'ഉൾക്കാഴ്ചയേ',
    into: 'കുറിച്ചുള്ള',
    mysteries: 'രഹസ്യങ്ങളെ',
    soon: 'വൈകാതെ',
    taxi: 'ടാക്സി',
    drivers: 'ഡ്രൈവർമാരും',
    doctors: 'ഡോക്ടർമാരും',
    professors: 'പ്രൊഫസർമാരും',
    would: 'ചെയ്യുമായിരുന്നു',
    rather: 'കൂടുതൽ ഇഷ്ടപ്പെടുന്നു',
    leave: 'വിടാൻ',
    these: 'ഈ',
    definitions: 'നിർവചനങ്ങൾ',
    philosophers: 'തത്ത്വചിന്തകർക്കും',
    dictionary: 'നിഘണ്ടുവിനും',
    really: 'യഥാർത്ഥത്തിൽ',
    matters: 'പ്രധാനപ്പെട്ടത്',
    how: 'എങ്ങനെ',
    feel: 'തോന്നുന്നു',
    living: 'ജീവിക്കുന്നതും',
    working: 'ജോലി ചെയ്യുന്നതും',
    met: 'കണ്ടുമുട്ടിയപ്പോൾ',
    february: 'ഫെബ്രുവരിയിൽ',
    six: 'ആറിൽ',
    than: 'കാലമായി',
    ten: 'പത്ത്',
    eighty: 'എൺപത്തി',
    championship: 'ചാമ്പ്യൻഷിപ്പ്',
    hundreds: 'നൂറുകണക്കിന്',
    players: 'കളിക്കാർക്കെതിരെ',
    knew: 'അറിയാമായിരുന്നു',
    expect: 'പ്രതീക്ഷിക്കണമെന്ന്',
    opponents: 'എതിരാളികളിൽ നിന്ന്',
    myself: 'എന്നിൽ നിന്നുതന്നെ',
    used: 'ശീലിച്ച ആളായിരുന്നു',
    measure: 'അളക്കാൻ',
    moves: 'നീക്കങ്ങൾ',
    gauge: 'കണക്കാക്കാൻ',
    emotional: 'വൈകാരിക',
    state: 'അവസ്ഥ',
    watching: 'ശ്രദ്ധിച്ചുകൊണ്ട്',
    body: 'ശരീരഭാഷ',
    looking: 'നോക്കിക്കൊണ്ട്',
    eyes: 'കണ്ണുകളിലേക്ക്',
    sat: 'ഇരുന്നു',
    across: 'എതിർവശത്ത്',
    chessboard: 'ചെസ്സ് ബോർഡിൽ',
    immediately: 'ഉടൻതന്നെ',
    sensed: 'അറിഞ്ഞു',
    unsettling: 'അസ്വസ്ഥതയുണ്ടാക്കുന്ന',
    might: 'കഴിയും',
    experience: 'അനുഭവം',
    similar: 'സമാനമായ',
    feeling: 'വികാരം',
    ride: 'യാത്ര ചെയ്യുമ്പോൾ',
    driverless: 'ഡ്രൈവറില്ലാത്ത',
    car: 'കാറിൽ',
    manager: 'മാനേജർ',
    issues: 'നൽകുമ്പോൾ',
    order: 'നിർദ്ദേശം',
    work: 'ജോലിസ്ഥലത്ത്',
    sure: 'ഉറപ്പില്ലായിരുന്നു',
    thing: 'സാധനത്തിന്',
    capable: 'കഴിവുണ്ടെന്ന്',
    advance: 'മുന്നേറാൻ',
    invested: 'നിക്ഷേപിച്ചിരുന്നു',
    heavily: 'വലിയ തോതിൽ',
    lost: 'തോറ്റു',
    couldnt: 'കഴിഞ്ഞില്ല',
    help: 'തടയാൻ',
    wondering: 'ആലോചിക്കുന്നത്',
    invincible: 'അജയ്യനായിരിക്കുമോ',
    beloved: 'ഏറെ ഇഷ്ടപ്പെട്ട',
    over: 'അവസാനിച്ചോ',
    doubts: 'സംശയങ്ങൾ',
    fears: 'ഭയങ്ങൾ',
    only: 'ഒരേയൊരു',
    opponent: 'എതിരാളിയായ',
    such: 'ഇത്തരം',
    worries: 'ആശങ്കകൾ',
    fought: 'തിരിച്ചടിച്ചു',
    back: 'പോരാടി',
    after: 'ശേഷം',
    devastating: 'തകർക്കുന്ന',
    blow: 'പ്രഹരത്തിന്',
    win: 'വിജയിക്കാൻ',
    writing: 'സൂചനകൾ',
    wall: 'ചുമരിൽ',
    eventually: 'ഒടുവിൽ',
    suffered: 'നേരിടേണ്ടി വന്നില്ല',
    fate: 'വിധി',
    died: 'മരിച്ചു',
    plus: 'പ്ലസ്',
    another: 'മറ്റൊരു',
    elite: 'മികച്ച',
    player: 'കളിക്കാരനെതിരെ',
    experiment: 'പരീക്ഷണത്തിൽ',
    both: 'രണ്ടുപേരും',
    combine: 'സംയോജിപ്പിക്കാൻ',
    skills: 'നൈപുണ്യങ്ങൾ',
    effectively: 'ഫലപ്രദമായി',
    wanted: 'ആഗ്രഹിച്ചിരുന്നു',
    have: 'ഉണ്ടാകണമെന്ന്',
    today: 'ഇന്ന്',
    free: 'സൗജന്യ',
    app: 'ആപ്പ്',
    latest: 'ഏറ്റവും പുതിയ',
    mobile: 'മൊബൈൽ',
    phone: 'ഫോണിലെ',
    stronger: 'കൂടുതൽ ശക്തമായിരിക്കുമ്പോഴും',
    learned: 'പഠിച്ചത്',
    must: 'തീർച്ചയായും',
    conquer: 'കീഴടക്കണം',
    those: 'ആ',
    licking: 'നക്കിക്കൊണ്ട്',
    wounds: 'മുറിവുകൾ',
    got: 'ലഭിച്ചു',
    lot: 'വലിയൊരു',
    inspiration: 'പ്രചോദനം',
    battles: 'പോരാട്ടങ്ങളിൽ നിന്ന്',
    old: 'പഴയ',
    russian: 'റഷ്യൻ',
    saying: 'ചൊല്ല്',
    goes: 'പറയുന്നതുപോലെ',
    join: 'ചേരുക',
    together: 'ഒരുമിച്ച്',
    side: 'ഒപ്പം',
    combining: 'സംയോജിപ്പിച്ച്',
    strengths: 'കരുത്തുകൾ',
    intuition: 'ഉൾക്കാഴ്ച',
    calculation: 'കണക്കുകൂട്ടലും',
    strategy: 'തന്ത്രവും',
    tactics: 'നീക്കങ്ങളും',
    memory: 'ഓർമ്മശക്തിയും',
    perfect: 'തികഞ്ഞ',
    idea: 'ആശയം',
    eight: 'എട്ടിൽ',
    name: 'പേരിൽ',
    advanced: 'അഡ്വാൻസ്ഡ്',
    found: 'കണ്ടെത്തി',
    internet: 'ഇന്റർനെറ്റിൽ',
    thousand: 'അഞ്ചിൽ',
    five: 'അഞ്ചിൽ',
    freestyle: 'ഫ്രീസ്റ്റൈൽ',
    tournament: 'ടൂർണമെന്റ്',
    produced: 'നൽകി',
    revelation: 'വെളിപ്പെടുത്തൽ',
    team: 'ടീം',
    grandmasters: 'ഗ്രാൻഡ്മാസ്റ്റർമാരും',
    participated: 'പങ്കെടുത്തു',
    winners: 'വിജയികൾ',
    pair: 'ജോഡിയായിരുന്നു',
    amateur: 'അമേച്വർ',
    operating: 'പ്രവർത്തിപ്പിക്കുന്ന',
    three: 'മൂന്ന്',
    ordinary: 'സാധാരണ',
    pcs: 'പിസികൾ',
    skill: 'നൈപുണ്യം',
    coaching: 'പരിശീലിപ്പിക്കുന്ന',
    counteracted: 'മറികടന്നു',
    superior: 'കൂടുതൽ മികച്ച',
    greater: 'കൂടിയ',
    computational: 'കമ്പ്യൂട്ടേഷണൽ',
    power: 'ശക്തിയെയും',
    others: 'മറ്റുള്ളവരുടെ',
    reached: 'എത്തിച്ചേർന്നു',
    formulation: 'സൂത്രവാക്യത്തിൽ',
    weak: 'ദുർബലനായ',
    better: 'കൂടുതൽ മികച്ച',
    process: 'പ്രക്രിയയും',
    powerful: 'ശക്തമായ',
    alone: 'മാത്രമായതിനേക്കാൾ',
    remarkably: 'ശ്രദ്ധേയമായി',
    strong: 'കരുത്തനായ',
    inferior: 'മോശമായ',
    convinced: 'ബോധ്യപ്പെടുത്തി',
    need: 'ആവശ്യമാണെന്ന്',
    interfaces: 'ഇന്റർഫേസുകൾ',
    coach: 'പരിശീലിപ്പിക്കാൻ',
    useful: 'പ്രയോജനകരമായ',
    intelligence: 'ബുദ്ധിയിലേക്ക്',
    isnt: 'അല്ല',
    future: 'ഭാവി',
    present: 'വർത്തമാനകാലമാണ്',
    online: 'ഓൺലൈൻ',
    translation: 'വിവർത്തനം',
    gist: 'സാരം',
    article: 'ലേഖനത്തിന്റെ',
    foreign: 'വിദേശ',
    newspaper: 'പത്രത്തിലെ',
    knows: 'അറിയാം',
    far: 'വളരെ',
    use: 'ഉപയോഗിക്കുന്നു',
    make: 'മനസ്സിലാക്കാൻ',
    sense: 'അർത്ഥം',
    learns: 'പഠിക്കുന്നു',
    corrections: 'തിരുത്തലുകളിൽ നിന്ന്',
    going: 'പോകാൻ പോകുന്നുണ്ടോ',
    send: 'അയയ്ക്കാൻ',
    kids: 'കുട്ടികളെ',
    school: 'സ്കൂളിലേക്ക്',
    self: 'സ്വയം',
    driving: 'ഓടിക്കുന്ന',
    accuracy: 'കൃത്യതയുള്ള',
    percent: 'ശതമാനം',
    nine: 'ഒമ്പത്',
    leap: 'കുതിച്ചുചാട്ടം',
    forward: 'മുന്നോട്ടുള്ള',
    add: 'ചേർക്കാൻ',
    crucial: 'നിർണ്ണായകമായ',
    decimal: 'ദശാംശ',
    places: 'സ്ഥാനങ്ങൾ',
    twenty: 'ഇരുപത്',
    second: 'രണ്ടാമത്തെ',
    sensational: 'പ്രകോപനപരമായ',
    headline: 'തലക്കെട്ട്',
    commonplace: 'സാധാരണമായി',
    move: 'കടന്നുവരുമ്പോൾ',
    sector: 'മേഖലയിലേക്കും',
    seemingly: 'തോന്നുന്ന വിധത്തിൽ',
    unlike: 'വ്യത്യസ്തമായി',
    past: 'ഭൂതകാലത്തിൽ നിന്ന്',
    farm: 'കാർഷിക',
    animals: 'മൃഗങ്ങളെ',
    manual: 'കായിക',
    labour: 'അധ്വാനത്തെയും',
    coming: 'ലക്ഷ്യമിടുകയാണ്',
    college: 'കോളേജ്',
    degrees: 'ബിരുദങ്ങളുള്ളവരെയും',
    political: 'രാഷ്ട്രീയ',
    influence: 'സ്വാധീനമുള്ളവരെയും',
    tell: 'പറയാൻ',
    excellent: 'അത്യന്തം സന്തോഷകരമായ',
    news: 'വാർത്തയാണെന്ന്',
    profession: 'തൊഴിലിനും',
    pressures: 'സമ്മർദ്ദങ്ങൾ',
    else: 'മറ്റൊന്നാണെങ്കിൽ',
    mean: 'അർത്ഥമാക്കുന്നത്',
    ceased: 'നിലച്ചു',
    progress: 'പുരോഗതി',
    dont: 'കഴിയില്ല',
    choose: 'തിരഞ്ഞെടുക്കാൻ',
    technological: 'സാങ്കേതിക',
    stops: 'നിലയ്ക്കുമെന്ന്',
    cannot: 'കഴിയില്ല',
    down: 'കുറയ്ക്കാൻ',
    fact: 'യാഥാർത്ഥ്യത്തിൽ',
    speed: 'വേഗത കൂട്ടണം',
    excels: 'മികച്ചുനിൽക്കുന്നു',
    removing: 'നീക്കുന്നതിൽ',
    difficulties: 'ബുദ്ധിമുട്ടുകളും',
    uncertainties: 'അനിശ്ചിതത്വങ്ങളും',
    lives: 'ജീവിതങ്ങളിൽ നിന്ന്',
    seek: 'തേടണം',
    difficult: 'കഠിനമായ',
    uncertain: 'അനിശ്ചിതത്വമുള്ള',
    challenges: 'വെല്ലുവിളികൾ',
    calculations: 'കണക്കുകൂട്ടലുകൾ',
    understanding: 'ധാരണ',
    instructions: 'നിർദ്ദേശങ്ങൾ',
    purpose: 'ലക്ഷ്യം',
    objectivity: 'നിഷ്പക്ഷത',
    passion: 'തീവ്രത',
    worry: 'ആശങ്കപ്പെടേണ്ട',
    reality: 'യാഥാർത്ഥ്യമാക്കി',
    fail: 'പരാജയപ്പെടുകയാണെങ്കിൽ',
    grew: 'ആയിപ്പോയതുകൊണ്ടാണ്',
    complacent: 'ആത്മസംതൃപ്തരായി',
    limited: 'പരിമിതപ്പെടുത്തിയതുകൊണ്ടാണ്',
    ambitions: 'ലക്ഷ്യങ്ങളെ',
    defined: 'നിർവചിക്കപ്പെടുന്നത്',
    any: 'ഏതെങ്കിലും',
    swinging: 'വീശുന്നതോ',
    one: 'ഒരു',
    dream: 'സ്വപ്നം കാണാൻ',
    let: 'നമുക്ക്',
    us: 'നമുക്ക്',
    big: 'വലുതായി',
    thank: 'നന്ദി',
    you: 'നിങ്ങൾക്ക്',
    house: 'വീട്',
    far: 'ദൂരെ',
    away: 'അകലെ',
    once: 'ഒരിക്കൽ',
    received: 'ലഭിച്ചു',
    love: 'സ്നേഹം',
    woman: 'സ്ത്രീ',
    withdrew: 'ഒതുങ്ങി',
    silence: 'നിശബ്ദത',
    snakes: 'പാമ്പുകൾ',
    among: 'ഇടയിൽ',
    books: 'പുസ്തകങ്ങൾ',
    young: 'ചെറുപ്പമായിരുന്ന',
    read: 'വായിക്കാൻ',
    blood: 'രക്തം',
    cold: 'തണുത്ത',
    moon: 'ചന്ദ്രൻ',
    often: 'പലപ്പോഴും',
    peer: 'എത്തിനോക്കുക',
    blind: 'അന്ധമായ',
    windows: 'ജനാലകൾ',
    listen: 'കേൾക്കുക',
    frozen: 'തണുത്തുറഞ്ഞ',
    air: 'വായു',
    wild: 'കടുത്ത',
    despair: 'നിരാശ',
    pick: 'എടുക്കുക',
    armful: 'ഒരു പിടി',
    darkness: 'ഇരുട്ട്',
    bring: 'കൊണ്ടുവരിക',
    lie: 'കിടക്കുക',
    behind: 'പിന്നിൽ',
    bedroom: 'കിടപ്പുമുറി',
    door: 'വാതിൽ',
    brooding: 'ദുഃഖിച്ചിരിക്കുന്ന',
    dog: 'നായ',
    radha: 'രാധ',
    campus: 'ക്യാമ്പസ്',
    walked: 'നടന്നു',
    home: 'വീട്',
    suresh: 'സുരേഷ്',
    standing: 'നിൽക്കുന്നു',
    bus: 'ബസ്',
    beach: 'കടൽത്തീരം',
    seashells: 'കക്കകൾ',
    salty: 'ഉപ്പുരസമുള്ള',
    whispers: 'മന്ത്രിക്കൽ',
    wind: 'കാറ്റ്',
    magazine: 'മാസിക',
    ping: 'പിങ്',
    samuel: 'സാമുവൽ',
    beckett: 'ബെക്കറ്റ്',
    crowd: 'ആൾക്കൂട്ടം',
    saturday: 'ശനിയാഴ്ച',
    bell: 'മണി',
    dour: 'കടുപ്പമുള്ള',
    mistaking: 'തെറ്റിദ്ധരിക്കുകയാണ്',
    blanched: 'വിളറിപ്പോയി',
    bowed: 'കുനിച്ച',
    bhaskaran: 'ഭാസ്കരൻ',
    kannan: 'കണ്ണൻ',
    courtyard: 'മുറ്റം',
    glasses: 'കണ്ണട',
    verandah: 'വരാന്ത',
    statue: 'പ്രതിമ',
    heaved: 'ഉയർന്നുതാണു',
    froze: 'മരവിച്ചു',
    madhavi: 'മാധവി',
    daddy: 'ഡാഡി',
    quivered: 'വിറച്ചു',
    dhoti: 'മുണ്ട്',
    confusion: 'ആശയക്കുഴപ്പം',
    bellowed: 'ഉച്ചത്തിൽ വിളിച്ചു',
    chirped: 'മറുപടി പറഞ്ഞു',
    sandal: 'ചന്ദന',
    paste: 'കുറി',
    forehead: 'നെറ്റി',
    hushed: 'പതിഞ്ഞ',
    trembling: 'വിറയ്ക്കുകയായിരുന്നു',
    mommy: 'മമ്മി',
    slipped: 'വഴുതി',
    tormenting: 'പീഡിപ്പിക്കുന്നത്',
    compassion: 'അനുകമ്പ',
    upstairs: 'മുകളിലത്തെ',
    pillow: 'തലയിണ',
    circles: 'വട്ടം',
    wrenching: 'തിരുമ്മിക്കൊണ്ട്',
    reddened: 'ചുവന്നു',
    sobs: 'ഏങ്ങലടികൾ',
    rice: 'ചോറ്',
    eighteen: 'പതിനെട്ട്',
    sorrow: 'സങ്കടം',
    sympathy: 'സഹതാപം',
    ceremony: 'ചടങ്ങ്',
    sacrificed: 'ത്യജിച്ചത്',
    math: 'കണക്ക്',
    exam: 'പരീക്ഷ',
    cinema: 'സിനിമ',
    fairy: 'യക്ഷിക്കഥകൾ',
    tales: 'കഥകൾ',
    viscous: 'കട്ടിയുള്ള',
    erased: 'മായ്ച്ചുകളഞ്ഞു',
    sunset: 'സൂര്യാസ്തമയം',
    newspaper: 'പത്രം',
    misery: 'ദുരിതം',
    clutched: 'പിടികൂടി',
    throat: 'തൊണ്ട',
    porch: 'പൂമുഖം',
    distress: 'വേദന',
    palms: 'കൈപ്പത്തികൾ',
    exited: 'പുറത്തുകടന്നു',
    oil: 'എണ്ണ',
    reciting: 'ജപിക്കുന്ന',
    gods: 'ദൈവങ്ങളുടെ',
    unfamiliarity: 'അപരിചിതത്വം',
    nests: 'കൂടുകൾ',
    stranger: 'അപരിചിത',
    swayed: 'ആടിയുലഞ്ഞു',
    whistling: 'ചൂളമടിക്കുന്ന',
    gusts: 'കാറ്റുകൾ',
    crashed: 'ആഞ്ഞടിച്ചു',
    shore: 'തീരം',
    poured: 'പരന്നൊഴുകി',
  };

  // Chapters belonging strictly to Unit IV · Into the Unseen
  const UNIT_CHAPTERS = [
    {
      id: 'u4-cat-apartment',
      title: 'Cat in an Empty Apartment',
      author: 'Wislawa Szymborska',
      genre: 'Poetry',
      summary:
        'A poignant poem observing how a cat experiences a home after someone has passed away and everything feels strangely changed.',
      fullChapterText:
        'Die – you can’t do that to a cat. Since what can a cat do in an empty apartment? Climb the walls? Rub up against the furniture? Nothing seems different here but nothing is the same. Nothing has been moved but there’s more space. And at nighttime no lamps are lit. Footsteps on the staircase, but they’re new ones. The hand that puts fish on the saucer has changed, too. Something doesn’t start at its usual time. Something doesn’t happen as it should. Someone was always, always here, then suddenly disappeared and stubbornly stays disappeared. Every closet has been examined. Every shelf has been explored. Excavations under the carpet turned up nothing. A commandment was even broken; papers scattered everywhere. What remains to be done. Just sleep and wait. Just wait till he turns up, just let him show his face. Will he ever get a lesson on what not to do to a cat. Sidle towards him as if unwilling and ever so slow on visibly offended paws, and no leaps or squeals at least to start.',
      fullMalayalamTranslation:
        'മരിക്കുക – ഒരു പൂച്ചയോട് അങ്ങനെ ചെയ്യാൻ നിങ്ങൾക്ക് കഴിയില്ല. കാരണം ശൂന്യമായ ഒരു അപ്പാർട്ട്മെന്റിൽ ഒരു പൂച്ചയ്ക്ക് എന്ത് ചെയ്യാൻ കഴിയും? ചുമരുകളിൽ കയറണോ? ഫർണിച്ചറുകളിൽ ഉരസണോ? ഇവിടെ ഒന്നും വ്യത്യസ്തമായി തോന്നുന്നില്ല, എന്നാൽ ഒന്നും പഴയതുപോലെയല്ല. ഒന്നും മാറ്റിയിട്ടില്ല, എന്നാൽ കൂടുതൽ സ്ഥലം കാണുന്നു. രാത്രികാലങ്ങളിൽ വിളക്കുകളൊന്നും തെളിച്ചിട്ടില്ല. ഗോവണിപ്പടിയിൽ കാൽവെയ്പ്പുകൾ കേൾക്കുന്നു, എന്നാൽ അവ പുതിയവയാണ്. സോസറിൽ മീൻ വയ്ക്കുന്ന കൈയും മാറിയിരിക്കുന്നു. എന്തോ ഒന്ന് പതിവ് സമയത്ത് തുടങ്ങുന്നില്ല. എന്തോ ഒന്ന് വേണ്ടതുപോലെ സംഭവിക്കുന്നില്ല. ആരോ ഒരാൾ എപ്പോഴും, എപ്പോഴും ഇവിടെ ഉണ്ടായിരുന്നു, പിന്നീട് പെട്ടെന്ന് അപ്രത്യക്ഷമായി, വാശിയോടെ അപ്രത്യക്ഷമായിത്തന്നെ തുടരുന്നു. ഓരോ അലമാരയും പരിശോധിച്ചു കഴിഞ്ഞു. ഓരോ തട്ടും അന്വേഷിച്ചു കഴിഞ്ഞു. പരവതാനിക്കടിയിലെ പരിശോധനകളിൽ ഒന്നും കണ്ടെത്തിയില്ല. ഒരു കല്പന പോലും ലംഘിക്കപ്പെട്ടു; കടലാസുകൾ എല്ലായിടത്തും ചിതറിക്കിടക്കുന്നു. ഇനി എന്താണ് ചെയ്യാനുള്ളത്. വെറുതെ ഉറങ്ങുകയും കാത്തിരിക്കുകയും ചെയ്യുക. അവൻ വരുന്നതുവരെ കാത്തിരിക്കുക, അവൻ മുഖം കാണിക്കട്ടെ. ഒരു പൂച്ചയോട് ചെയ്യാൻ പാടില്ലാത്തതിനെക്കുറിച്ച് അവന് എപ്പോഴെങ്കിലും ഒരു പാഠം ലഭിക്കും. മനസ്സില്ലായ്മയോടെയും വളരെ പതുക്കെയും, വ്യക്തമായി പിണങ്ങിയ കാലടികളോടെ അവന്റെ അടുത്തേക്ക് ചരിഞ്ഞുനടക്കുക; തുടക്കത്തിലെങ്കിലും ചാട്ടങ്ങളോ ശബ്ദങ്ങളോ വേണ്ട.',
    },
    {
      
      id: 'u4-live-with-them',
      title: 'Let’s Live with Them',
      author: 'Garry Kasparov',
      genre: 'Prose',
      summary:
        'Garry Kasparov reflects on human-versus-machine chess matches against Deep Blue, the rise of human-plus-machine collaboration, and why dreaming big defines our humanity.',
      fullChapterText:
        'This story begins in 1985, when at age 22, I became the World Chess Champion after beating Anatoly Karpov. Earlier that year, I played what is called simultaneous exhibition against 32 of the world\'s best chess-playing machines in Hamburg, Germany. I won all the games, and then it was not considered much of a surprise that I could beat 32 computers at the same time. To me, that was the golden age. Machines were weak, and my hair was strong. Just 12 years later, I was fighting for my life against just one computer in a match called by the cover of Newsweek -"The Brain\'s Last Stand." From mythology to science fiction, human versus machine has been often portrayed as a matter of life and death. John Henry, called the steel-driving man in the 19th century African American folk legend, was pitted in a race against a steam-powered hammer bashing a tunnel through mountain rock. John Henry\'s legend is a part of a long historical narrative pitting humanity versus technology. And this competitive rhetoric is standard now. We are in a race against the machines, in a fight or even in a war. Jobs are being killed off. People are being replaced as if they had vanished from the Earth. It\'s enough to think that the movies like "The Terminator" or "The Matrix" are nonfiction. There are very few instances of an arena where the human body and mind can compete on equal terms with a computer or a robot. Actually, I wish there were a few more. Instead, it was my blessing and my curse to literally become the proverbial man in the man versus machine competition that everybody is still talking about. In the most famous human-machine competition since John Henry, I played two matches against the IBM supercomputer, Deep Blue. Nobody remembers that I won the first match in Philadelphia, before losing the rematch the following year in New York. But I guess that\'s fair. There is no day in history, special calendar entry for all the people who failed to climb Mt. Everest before Sir Edmund Hillary and Tensing Norgay made it to the top. And in 1997, I was still the world champion when chess computers finally came of age. I was Mt. Everest, and Deep Blue reached the summit. I should say of course, not that Deep Blue did it, but its human creators -- Anantharaman, Campbell, Hoane, Hsu. Hats off to them. As always, machine\'s triumph was a human triumph, something we tend to forget when humans are surpassed by our own creations. Deep Blue was victorious, but was it intelligent? No, no it wasn\'t, at least not in the way Alan Turing and other founders of computer science had hoped. It turned out that chess could be crunched by brute force, once hardware got fast enough and algorithms got smart enough. By the definition of the output of grandmaster-level chess, Deep Blue was intelligent. But even at the incredible speed, 200 million positions per second, Deep Blue\'s method provided little of the dreamed-of insight into the mysteries of human intelligence. Soon, machines will be taxi drivers and doctors and professors, but will they be \'intelligent?\' I would rather leave these definitions to the philosophers and to the dictionary. What really matters is how we humans feel about living and working with these machines. When I first met Deep Blue in February 1996, I had been the world champion for more than 10 years, and I had played 182 world championship games and hundreds of games against top players. I knew what to expect from my opponents and what to expect from myself. I was used to measure their moves and to gauge their emotional state by watching their body language and looking into their eyes. And then I sat across the chessboard from Deep Blue. I immediately sensed something new, something unsettling. You might experience a similar feeling the first time you ride in a driverless car or the first time your new computer manager issues an order at work. But when I sat at that first game, I couldn\'t be sure what is this thing capable of. Technology can advance in leaps, and IBM had invested heavily. I lost that game. And I couldn\'t help wondering, might it be invincible? Was my beloved game of chess over? These were human doubts, human fears, and the only thing I knew for sure was that my opponent Deep Blue had no such worries at all. I fought back after this devastating blow to win the first match, but the writing was on the wall. I eventually lost to the machine but I didn\'t suffer the fate of John Henry who won but died with his hammer in his hand. I played this human-plus-machine competition against another elite player. But in this first experiment, we both failed to combine human and machine skills effectively. It turned out that the world of chess still wanted to have a human chess champion. And even today, when a free chess app on the latest mobile phone is stronger than Deep Blue, people are still playing chess, even more than ever before. What I learned from my own experience is that we must face our fears if we want to get the most out of our technology, and we must conquer those fears if we want to get the best out of our humanity. While licking my wounds, I got a lot of inspiration from my battles against Deep Blue. As the old Russian saying goes, if you can\'t beat them, join them. Then I thought, what if I could play with a computer -- together with a computer at my side, combining our strengths, human intuition plus machine\'s calculation, human strategy plus machine tactics, human experience plus machine\'s memory. Could it be the perfect game ever played? My idea came to life in 1998 under the name of Advanced Chess when I played. Advanced Chess found its home on the internet, and in 2005, a so-called freestyle chess tournament produced a revelation. A team of grandmasters and top machines participated, but the winners were not grandmasters, not a supercomputer. The winners were a pair of amateur American chess players operating three ordinary PCs at the same time. Their skill of coaching their machines effectively counteracted the superior chess knowledge of their grandmaster opponents and much greater computational power of others. And I reached this formulation. A weak human player plus a machine plus a better process is superior to a very powerful machine alone, but more remarkably, is superior to a strong human player plus machine and an inferior process. This convinced me that we would need better interfaces to help us coach our machines towards more useful intelligence. Human plus machine isn\'t the future, it\'s the present. Everybody who has used online translation to get the gist of a news article from a foreign newspaper, knows that it\'s far from perfect. We use our human experience to make sense out of that, and then the machine learns from our corrections. Are you going to send your kids to school in a self-driving car with 90 percent accuracy, even with 99 percent? No. We need a leap forward to add a few more crucial decimal places. Twenty years after my second match with Deep Blue, this sensational \'The Brain\'s Last Stand\' headline has become commonplace as intelligent machines move in every sector, seemingly every day. But unlike in the past, when machines replaced farm animals and manual labour, they are now coming after people with college degrees and political influence. And as someone who fought machines and lost, I am here to tell you this is excellent news. Eventually, every profession will have to feel these pressures or else it will mean humanity has ceased to make progress. We don\'t get to choose when and where technological progress stops. We cannot slow down. In fact, we have to speed up. Our technology excels at removing difficulties and uncertainties from our lives, and so we must seek out ever more difficult, ever more uncertain challenges. Machines have calculations, we have understanding. Machines have instructions, we have purpose. Machines have objectivity, we have passion. We should not worry about what our machines can do today. Instead, we should worry about what they still cannot do today, because we will need the help of the new, intelligent machines to turn our grandest dreams into reality. And if we fail, it\'s not because our machines are too intelligent, or not intelligent enough; it\'s because we grew complacent and limited our ambitions. Our humanity is not defined by any skill, like swinging a hammer or even playing chess. There\'s one thing, only a human can do - that\'s dream. So, let us dream big. Thank you.',
      fullMalayalamTranslation:
        'ഈ കഥ ആരംഭിക്കുന്നത് 1985-ലാണ്; 22-ാം വയസ്സിൽ അനറ്റോളി കാർപോവിനെ തോൽപ്പിച്ച് ഞാൻ ലോക ചെസ്സ് ചാമ്പ്യനായി മാറിയപ്പോൾ. ആ വർഷം ആദ്യം, ജർമ്മനിയിലെ ഹാംബർഗിൽ ലോകത്തിലെ ഏറ്റവും മികച്ച 32 ചെസ്സ് കളിക്കുന്ന യന്ത്രങ്ങൾക്കെതിരെ സൈമൾട്ടേനിയസ് എക്സിബിഷൻ എന്ന് വിളിക്കപ്പെടുന്ന മത്സരം ഞാൻ കളിച്ചു. എല്ലാ കളികളിലും ഞാൻ വിജയിച്ചു; ഒരേസമയം 32 കമ്പ്യൂട്ടറുകളെ തോൽപ്പിക്കാൻ എനിക്ക് കഴിഞ്ഞതിൽ അന്ന് വലിയ അത്ഭുതമൊന്നും കണക്കാക്കപ്പെട്ടിരുന്നില്ല. എന്നെ സംബന്ധിച്ച് അതൊരു സുവർണ്ണകാലമായിരുന്നു. യന്ത്രങ്ങൾ ദുർബലമായിരുന്നു, എന്റെ മുടി കരുത്തുള്ളതായിരുന്നു. വെറും 12 വർഷങ്ങൾക്ക് ശേഷം, ന്യൂസ്‌വീക്കിന്റെ മുഖചിത്രം “തലച്ചോറിന്റെ അവസാനത്തെ പോരാട്ടം” എന്ന് വിശേഷിപ്പിച്ച ഒരു മത്സരത്തിൽ കേവലം ഒരൊറ്റ കമ്പ്യൂട്ടറിനെതിരെ ഞാൻ എന്റെ ജീവനുവേണ്ടി പോരാടുകയായിരുന്നു. പുരാണങ്ങൾ മുതൽ സയൻസ് ഫിക്ഷൻ വരെ, മനുഷ്യനും യന്ത്രവും തമ്മിലുള്ള പോരാട്ടം പലപ്പോഴും ജീവന്റെയും മരണത്തിന്റെയും കാര്യമായാണ് ചിത്രീകരിക്കപ്പെട്ടിരിക്കുന്നത്. പത്തൊൻപതാം നൂറ്റാണ്ടിലെ ആഫ്രിക്കൻ അമേരിക്കൻ നാടോടി ഐതിഹ്യത്തിൽ സ്റ്റീൽ-ഡ്രൈവിംഗ് മാൻ എന്നറിയപ്പെടുന്ന ജോൺ ഹെൻറിയെ, പർവ്വത പാറയിലൂടെ ഒരു തുരങ്കം തകർക്കുന്ന ആവിയിൽ പ്രവർത്തിക്കുന്ന ചുറ്റികയ്ക്കെതിരെ ഒരു മത്സരത്തിൽ നിർത്തി. ജോൺ ഹെൻറിയുടെ ഐതിഹ്യം മനുഷ്യരാശിയെയും സാങ്കേതികവിദ്യയെയും എതിർനിർത്തുന്ന ദീർഘമായ ചരിത്രപരമായ ആഖ്യാനത്തിന്റെ ഭാഗമാണ്. ഈ മത്സരസ്വഭാവമുള്ള വാചാടോപം ഇപ്പോൾ സാധാരണമാണ്. നമ്മൾ യന്ത്രങ്ങൾക്കെതിരായ ഒരു ഓട്ടത്തിലാണ്, ഒരു പോരാട്ടത്തിലാണ്, അല്ലെങ്കിൽ ഒരു യുദ്ധത്തിലാണ്. ജോലികൾ ഇല്ലാതാക്കപ്പെട്ടുകൊണ്ടിരിക്കുന്നു. ഭൂമിയിൽ നിന്ന് അപ്രത്യക്ഷമായതുപോലെ ആളുകൾ മാറ്റിസ്ഥാപിക്കപ്പെടുന്നു. “ദ ടെർമിനേറ്റർ” അല്ലെങ്കിൽ “ദ മാട്രിക്സ്” പോലുള്ള സിനിമകൾ യാഥാർത്ഥ്യമാണെന്ന് കരുതാൻ തക്കവണ്ണം അതുണ്ട്. മനുഷ്യന്റെ ശരീരത്തിനും മനസ്സിനും ഒരു കമ്പ്യൂട്ടറുമായോ റോബോട്ടുമായോ തുല്യനിലയിൽ മത്സരിക്കാൻ കഴിയുന്ന വേദികൾ വളരെ കുറവാണ്. യഥാർത്ഥത്തിൽ, അത്തരം വേദികൾ കുറച്ചുകൂടി ഉണ്ടായിരുന്നെങ്കിൽ എന്ന് ഞാൻ ആഗ്രഹിക്കുന്നു. പകരം, എല്ലാവരും ഇപ്പോഴും സംസാരിച്ചുകൊണ്ടിരിക്കുന്ന മനുഷ്യൻ വേഴ്സസ് യന്ത്രം മത്സരത്തിലെ പ്രസിദ്ധമായ മനുഷ്യനായി അക്ഷരാർത്ഥത്തിൽ മാറിയത് എന്റെ അനുഗ്രഹവും ശാപവുമായിരുന്നു. ജോൺ ഹെൻറിക്ക് ശേഷമുള്ള ഏറ്റവും പ്രശസ്തമായ മനുഷ്യ-യന്ത്ര മത്സരത്തിൽ, ഐബിഎം സൂപ്പർകമ്പ്യൂട്ടറായ ഡീപ് ബ്ലൂവിനെതിരെ ഞാൻ രണ്ട് മത്സരങ്ങൾ കളിച്ചു. അടുത്ത വർഷം ന്യൂയോർക്കിൽ നടന്ന റീമാച്ചിൽ തോൽക്കുന്നതിന് മുമ്പ്, ഫിലാഡെൽഫിയയിൽ നടന്ന ആദ്യ മത്സരത്തിൽ ഞാൻ വിജയിച്ച കാര്യം ആരും ഓർക്കുന്നില്ല. പക്ഷേ അത് ന്യായമാണെന്ന് ഞാൻ കരുതുന്നു. സർ എഡ്മണ്ട് ഹിലരിയും ടെൻസിംഗ് നോർഗെയും മുകളിലെത്തുന്നതിന് മുമ്പ് മൗണ്ട് എവറസ്റ്റ് കയറാൻ പരാജയപ്പെട്ട എല്ലാവർക്കും ചരിത്രത്തിലോ കലണ്ടറിലോ പ്രത്യേക ദിവസമോ കുറിപ്പോ ഇല്ല. 1997-ൽ, ചെസ്സ് കമ്പ്യൂട്ടറുകൾ ഒടുവിൽ പക്വത പ്രാപിച്ചപ്പോഴും ഞാൻ ലോക ചാമ്പ്യനായിരുന്നു. ഞാൻ മൗണ്ട് എവറസ്റ്റായിരുന്നു, ഡീപ് ബ്ലൂ കൊടുമുടിയിൽ എത്തി. തീർച്ചയായും ഞാൻ പറയേണ്ടത്, ഡീപ് ബ്ലൂ ആണ് അത് ചെയ്തതെന്നല്ല, മറിച്ച് അതിന്റെ മനുഷ്യ സ്രഷ്ടാക്കളായ — അനന്തരാമൻ, കാംബെൽ, ഹോൺ, ഹസു എന്നിവരാണ് എന്നാണ്. അവർക്ക് അഭിവാദ്യങ്ങൾ. എപ്പോഴും എന്നപോലെ, യന്ത്രത്തിന്റെ വിജയം ഒരു മനുഷ്യന്റെ വിജയമായിരുന്നു; നമ്മുടെ സ്വന്തം സൃഷ്ടികളെ മനുഷ്യർ മറികടക്കുമ്പോൾ നമ്മൾ മറക്കാൻ പ്രവണത കാണിക്കുന്ന ഒന്നാണത്. ഡീപ് ബ്ലൂ വിജയിച്ചു, എന്നാൽ അതിന് ബുദ്ധിയുണ്ടായിരുന്നോ? ഇല്ല, ഇല്ലായിരുന്നു; അലൻ ട്യൂറിംഗും കമ്പ്യൂട്ടർ സയൻസിന്റെ മറ്റു സ്ഥാപകരും പ്രതീക്ഷിച്ച രീതിയിലെങ്കിലും. ഹാർഡ്‌വെയർ വേണ്ടത്ര വേഗതയുള്ളതും അൽഗോരിതങ്ങൾ വേണ്ടത്ര മിടുക്കമുള്ളതുമായിക്കഴിഞ്ഞാൽ, ബ്രൂട്ട് ഫോഴ്സ് ഉപയോഗിച്ച് ചെസ്സ് കണക്കുകൂട്ടാൻ കഴിയുമെന്ന് തെളിഞ്ഞു. ഗ്രാൻഡ്മാസ്റ്റർ നിലവാരത്തിലുള്ള ചെസ്സ് ഔട്ട്പുട്ടിന്റെ നിർവചനം അനുസരിച്ച് ഡീപ് ബ്ലൂ ബുദ്ധിയുള്ളതായിരുന്നു. എന്നാൽ സെക്കൻഡിൽ 200 ദശലക്ഷം നിലകൾ എന്ന അവിശ്വസനീയമായ വേഗതയിൽ പോലും, മനുഷ്യബുദ്ധിയുടെ രഹസ്യങ്ങളിലേക്ക് സ്വപ്നം കണ്ടിരുന്ന ഉൾക്കാഴ്ച നൽകാൻ ഡീപ് ബ്ലൂവിന്റെ രീതിക്ക് കഴിഞ്ഞില്ല. വൈകാതെ യന്ത്രങ്ങൾ ടാക്സി ഡ്രൈവർമാരും ഡോക്ടർമാരും പ്രൊഫസർമാരുമാകും, എന്നാൽ അവ “ബുദ്ധിയുള്ളവയാകുമോ”? ഈ നിർവചനങ്ങൾ തത്ത്വചിന്തകർക്കും നിഘണ്ടുവിനും വിടാനാണ് ഞാൻ ആഗ്രഹിക്കുന്നത്. ഈ യന്ത്രങ്ങളോടൊപ്പം ജീവിക്കുന്നതിനെയും ജോലി ചെയ്യുന്നതിനെയും കുറിച്ച് നമുക്ക് എന്ത് തോന്നുന്നു എന്നതാണ് യഥാർത്ഥത്തിൽ പ്രധാനം. 1996 ഫെബ്രുവരിയിൽ ഞാൻ ആദ്യമായി ഡീപ് ബ്ലൂവിനെ കണ്ടുമുട്ടിയപ്പോൾ, ഞാൻ ലോക ചാമ്പ്യനായിട്ട് 10 വർഷത്തിലേറെയായിരുന്നു; 182 ലോക ചാമ്പ്യൻഷിപ്പ് കളികളും മികച്ച കളിക്കാർക്കെതിരെ നൂറുകണക്കിന് കളികളും ഞാൻ കളിച്ചിരുന്നു. എതിരാളികളിൽ നിന്ന് എന്താണ് പ്രതീക്ഷിക്കേണ്ടതെന്നും എന്നിൽ നിന്നുതന്നെ എന്താണ് പ്രതീക്ഷിക്കേണ്ടതെന്നും എനിക്ക് അറിയാമായിരുന്നു. അവരുടെ ശരീരഭാഷ ശ്രദ്ധിച്ചും കണ്ണുകളിലേക്ക് നോക്കിയും അവരുടെ നീക്കങ്ങൾ അളക്കാനും വൈകാരികാവസ്ഥ കണക്കാക്കാനും ഞാൻ ശീലിച്ചിരുന്നു. തുടർന്ന് ഞാൻ ചെസ്സ് ബോർഡിൽ ഡീപ് ബ്ലൂവിന് എതിർവശത്ത് ഇരുന്നു. പുതിയതും അസ്വസ്ഥതയുണ്ടാക്കുന്നതുമായ എന്തോ ഒന്ന് ഞാൻ ഉടൻതന്നെ അറിഞ്ഞു. ഡ്രൈവറില്ലാത്ത കാറിൽ ആദ്യമായി യാത്ര ചെയ്യുമ്പോഴോ, ജോലിസ്ഥലത്ത് പുതിയ കമ്പ്യൂട്ടർ മാനേജർ ആദ്യമായി നിർദ്ദേശം നൽകുമ്പോഴോ നിങ്ങൾക്കും സമാനമായ വികാരം അനുഭവപ്പെട്ടേക്കാം. എന്നാൽ ആ ആദ്യ കളിയിൽ ഇരുന്നപ്പോൾ, ഈ സാധനത്തിന് എന്ത് കഴിവുണ്ടെന്ന് എനിക്ക് ഉറപ്പില്ലായിരുന്നു. സാങ്കേതികവിദ്യയ്ക്ക് കുതിച്ചുചാട്ടങ്ങളിലൂടെ മുന്നേറാൻ കഴിയും, ഐബിഎം വലിയ തോതിൽ നിക്ഷേപം നടത്തിയിരുന്നു. ആ കളിയിൽ ഞാൻ തോറ്റു. ഇത് അജയ്യനായിരിക്കുമോ എന്ന് ആലോചിക്കാതിരിക്കാൻ എനിക്ക് കഴിഞ്ഞില്ല. എന്റെ ഏറെ ഇഷ്ടപ്പെട്ട ചെസ്സ് കളി അവസാനിച്ചോ? ഇവ മാനുഷിക സംശയങ്ങളും മാനുഷിക ഭയങ്ങളുമായിരുന്നു; എന്റെ എതിരാളിയായ ഡീപ് ബ്ലൂവിന് ഇത്തരം ആശങ്കകളൊന്നും തീരെ ഇല്ലായിരുന്നു എന്ന കാര്യം മാത്രമാണ് എനിക്ക് ഉറപ്പായി അറിയാമായിരുന്നത്. ഈ തകർക്കുന്ന പ്രഹരത്തിന് ശേഷം ഞാൻ ശക്തമായി തിരിച്ചടിച്ച് ആദ്യ മത്സരം വിജയിച്ചു, എന്നാൽ സൂചനകൾ വ്യക്തമായിരുന്നു. ഒടുവിൽ ഞാൻ യന്ത്രത്തോട് തോറ്റു, എങ്കിലും വിജയിച്ചെങ്കിലും കയ്യിൽ ചുറ്റികയുമായി മരിച്ച ജോൺ ഹെൻറിയുടെ വിധി എനിക്ക് നേരിടേണ്ടി വന്നില്ല. മറ്റൊരു മികച്ച കളിക്കാരനെതിരെ ഈ മനുഷ്യൻ-പ്ലസ്-യന്ത്ര മത്സരം ഞാൻ കളിച്ചു. എന്നാൽ ഈ ആദ്യ പരീക്ഷണത്തിൽ, മനുഷ്യന്റെയും യന്ത്രത്തിന്റെയും നൈപുണ്യങ്ങൾ ഫലപ്രദമായി സംയോജിപ്പിക്കുന്നതിൽ ഞങ്ങൾ രണ്ടുപേരും പരാജയപ്പെട്ടു. ചെസ്സ് ലോകത്തിന് ഇപ്പോഴും ഒരു മനുഷ്യ ചെസ്സ് ചാമ്പ്യനെ ആവശ്യമുണ്ടായിരുന്നു എന്ന് തെളിഞ്ഞു. ഏറ്റവും പുതിയ മൊബൈൽ ഫോണിലെ ഒരു സൗജന്യ ചെസ്സ് ആപ്പ് പോലും ഡീപ് ബ്ലൂവിനേക്കാൾ ശക്തമായിരിക്കുന്ന ഇക്കാലത്തും, ആളുകൾ മുമ്പത്തേക്കാൾ കൂടുതൽ ചെസ്സ് കളിച്ചുകൊണ്ടിരിക്കുന്നു. നമ്മുടെ സാങ്കേതികവിദ്യയിൽ നിന്ന് പരമാവധി പ്രയോജനം നേടണമെങ്കിൽ നമ്മൾ നമ്മുടെ ഭയങ്ങളെ നേരിടണം എന്നും, നമ്മുടെ മാനവികതയെ ഏറ്റവും മികച്ചതാക്കണമെങ്കിൽ ആ ഭയങ്ങളെ കീഴടക്കണം എന്നുമാണ് എന്റെ സ്വന്തം അനുഭവത്തിൽ നിന്ന് ഞാൻ പഠിച്ചത്. എന്റെ മുറിവുകൾ നക്കിക്കൊണ്ടിരിക്കുമ്പോൾ, ഡീപ് ബ്ലൂവിനെതിരായ പോരാട്ടങ്ങളിൽ നിന്ന് എനിക്ക് വലിയൊരു പ്രചോദനം ലഭിച്ചു. പഴയ റഷ്യൻ ചൊല്ല് പറയുന്നതുപോലെ, അവരെ തോൽപ്പിക്കാൻ കഴിയുന്നില്ലെങ്കിൽ അവരോടൊപ്പം ചേരുക. അപ്പോൾ ഞാൻ ചിന്തിച്ചു, എനിക്കൊരു കമ്പ്യൂട്ടറിനൊപ്പം കളിക്കാൻ കഴിഞ്ഞാലോ — എന്റെ ഒപ്പം ഒരു കമ്പ്യൂട്ടർ ഉണ്ടായിരിക്കുകയും, നമ്മുടെ കരുത്തുകൾ സംയോജിപ്പിക്കുകയും ചെയ്താലോ: മനുഷ്യന്റെ ഉൾക്കാഴ്ചയോടൊപ്പം യന്ത്രത്തിന്റെ കണക്കുകൂട്ടലും, മനുഷ്യന്റെ തന്ത്രത്തോടൊപ്പം യന്ത്രത്തിന്റെ നീക്കങ്ങളും, മനുഷ്യന്റെ അനുഭവത്തോടൊപ്പം യന്ത്രത്തിന്റെ ഓർമ്മശക്തിയും. ഇതുവരെ കളിച്ചതിൽ വച്ച് ഏറ്റവും മികച്ച കളിയായി അത് മാറുമോ? 1998-ൽ ഞാൻ കളിച്ചപ്പോൾ അഡ്വാൻസ്ഡ് ചെസ്സ് എന്ന പേരിൽ എന്റെ ആശയം യാഥാർത്ഥ്യമായി. അഡ്വാൻസ്ഡ് ചെസ്സ് ഇന്റർനെറ്റിൽ ഇടം കണ്ടെത്തി; 2005-ൽ ഫ്രീസ്റ്റൈൽ ചെസ്സ് ടൂർണമെന്റ് എന്ന് വിളിക്കപ്പെടുന്ന ഒരു ടൂർണമെന്റ് ഒരു വെളിപ്പെടുത്തൽ നൽകി. ഗ്രാൻഡ്മാസ്റ്റർമാരുടെയും മികച്ച യന്ത്രങ്ങളുടെയും ടീമുകൾ പങ്കെടുത്തു, എന്നാൽ വിജയികൾ ഗ്രാൻഡ്മാസ്റ്റർമാരോ ഒരു സൂപ്പർകമ്പ്യൂട്ടറോ ആയിരുന്നില്ല. ഒരേസമയം മൂന്ന് സാധാരണ പിസികൾ പ്രവർത്തിപ്പിക്കുന്ന ഒരു ജോഡി അമേരിക്കൻ അമേച്വർ ചെസ്സ് കളിക്കാരായിരുന്നു വിജയികൾ. തങ്ങളുടെ യന്ത്രങ്ങളെ പരിശീലിപ്പിക്കുന്നതിലെ അവരുടെ നൈപുണ്യം, ഗ്രാൻഡ്മാസ്റ്റർ എതിരാളികളുടെ കൂടുതൽ മികച്ച ചെസ്സ് അറിവിനെയും മറ്റുള്ളവരുടെ വളരെ കൂടിയ കമ്പ്യൂട്ടേഷണൽ ശക്തിയെയും ഫലപ്രദമായി മറികടന്നു. അങ്ങനെ ഞാൻ ഈ സൂത്രവാക്യത്തിൽ എത്തിച്ചേർന്നു. ദുർബലനായ ഒരു മനുഷ്യ കളിക്കാരൻ പ്ലസ് ഒരു യന്ത്രം പ്ലസ് കൂടുതൽ മികച്ച ഒരു പ്രക്രിയ എന്നത്, വളരെ ശക്തമായ ഒരു യന്ത്രം മാത്രമായതിനേക്കാൾ മികച്ചതാണ്; എന്നാൽ അതിലേറെ ശ്രദ്ധേയമായി, കരുത്തനായ ഒരു മനുഷ്യ കളിക്കാരൻ പ്ലസ് യന്ത്രം പ്ലസ് മോശമായ ഒരു പ്രക്രിയ എന്നതിനേക്കാൾ മികച്ചതാണ്. കൂടുതൽ പ്രയോജനകരമായ ബുദ്ധിയിലേക്ക് നമ്മുടെ യന്ത്രങ്ങളെ പരിശീലിപ്പിക്കാൻ സഹായിക്കുന്നതിന് കൂടുതൽ മികച്ച ഇന്റർഫേസുകൾ നമുക്ക് ആവശ്യമാണെന്ന് ഇത് എന്നെ ബോധ്യപ്പെടുത്തി. മനുഷ്യൻ പ്ലസ് യന്ത്രം എന്നത് ഭാവിയല്ല, അത് വർത്തമാനകാലമാണ്. വിദേശ പത്രത്തിലെ ഒരു വാർത്താ ലേഖനത്തിന്റെ സാരം മനസ്സിലാക്കാൻ ഓൺലൈൻ വിവർത്തനം ഉപയോഗിച്ചിട്ടുള്ള എല്ലാവർക്കും അത് പൂർണ്ണമല്ലെന്ന് അറിയാം. അതിന് അർത്ഥം മനസ്സിലാക്കാൻ നമ്മൾ നമ്മുടെ മനുഷ്യ അനുഭവം ഉപയോഗിക്കുന്നു, തുടർന്ന് നമ്മുടെ തിരുത്തലുകളിൽ നിന്ന് യന്ത്രം പഠിക്കുന്നു. 90 ശതമാനം കൃത്യതയുള്ള, അല്ലെങ്കിൽ 99 ശതമാനം പോലുമുള്ള ഒരു സെൽഫ്-ഡ്രൈവിംഗ് കാറിൽ നിങ്ങളുടെ കുട്ടികളെ സ്കൂളിലേക്ക് അയക്കാൻ നിങ്ങൾ പോകുന്നുണ്ടോ? ഇല്ല. കുറച്ചുകൂടി നിർണ്ണായകമായ ദശാംശ സ്ഥാനങ്ങൾ ചേർക്കാൻ നമുക്ക് മുന്നോട്ടുള്ള ഒരു കുതിച്ചുചാട്ടം ആവശ്യമാണ്. ഡീപ് ബ്ലൂവുമായുള്ള എന്റെ രണ്ടാമത്തെ മത്സരത്തിന് ഇരുപത് വർഷങ്ങൾക്ക് ശേഷം, ബുദ്ധിയുള്ള യന്ത്രങ്ങൾ എല്ലാ മേഖലയിലേക്കും, ദിവസവും എന്നപോലെ കടന്നുവരുമ്പോൾ, “തലച്ചോറിന്റെ അവസാനത്തെ പോരാട്ടം” എന്ന ഈ പ്രകോപനപരമായ തലക്കെട്ട് സാധാരണമായി മാറിയിരിക്കുന്നു. എന്നാൽ ഭൂതകാലത്തിൽ യന്ത്രങ്ങൾ കാർഷിക മൃഗങ്ങളെയും കായിക അധ്വാനത്തെയും മാറ്റിസ്ഥാപിച്ചതിൽ നിന്ന് വ്യത്യസ്തമായി, അവ ഇപ്പോൾ കോളേജ് ബിരുദങ്ങളുള്ളവരെയും രാഷ്ട്രീയ സ്വാധീനമുള്ളവരെയും ലക്ഷ്യമിടുകയാണ്. യന്ത്രങ്ങളോട് പൊരുതി തോറ്റ ഒരാളെന്ന നിലയിൽ, ഇതൊരു അത്യന്തം സന്തോഷകരമായ വാർത്തയാണെന്ന് നിങ്ങളോട് പറയാൻ ഞാൻ ഇവിടെയുണ്ട്. ഒടുവിൽ എല്ലാ തൊഴിലിനും ഈ സമ്മർദ്ദങ്ങൾ അനുഭവിക്കേണ്ടി വരും; അല്ലാത്തപക്ഷം അതിനർത്ഥം മനുഷ്യരാശിക്ക് പുരോഗതി നിലച്ചു എന്നായിരിക്കും. സാങ്കേതിക പുരോഗതി എപ്പോൾ, എവിടെ നിലയ്ക്കുമെന്ന് തിരഞ്ഞെടുക്കാൻ നമുക്ക് കഴിയില്ല. നമുക്ക് വേഗത കുറയ്ക്കാൻ കഴിയില്ല. വാസ്തവത്തിൽ, നമ്മൾ വേഗത കൂട്ടണം. നമ്മുടെ ജീവിതങ്ങളിൽ നിന്ന് ബുദ്ധിമുട്ടുകളും അനിശ്ചിതത്വങ്ങളും നീക്കുന്നതിൽ നമ്മുടെ സാങ്കേതികവിദ്യ മികച്ചുനിൽക്കുന്നു; അതുകൊണ്ട് നമ്മൾ എല്ലായ്പ്പോഴും കൂടുതൽ കഠിനവും കൂടുതൽ അനിശ്ചിതത്വമുള്ളതുമായ വെല്ലുവിളികൾ തേടണം. യന്ത്രങ്ങൾക്ക് കണക്കുകൂട്ടലുകളുണ്ട്, നമുക്ക് ധാരണയുണ്ട്. യന്ത്രങ്ങൾക്ക് നിർദ്ദേശങ്ങളുണ്ട്, നമുക്ക് ലക്ഷ്യമുണ്ട്. യന്ത്രങ്ങൾക്ക് നിഷ്പക്ഷതയുണ്ട്, നമുക്ക് തീവ്രതയുണ്ട്. നമ്മുടെ യന്ത്രങ്ങൾക്ക് ഇന്ന് എന്ത് ചെയ്യാൻ കഴിയും എന്നതിൽ നമ്മൾ ആശങ്കപ്പെടേണ്ട. പകരം, അവയ്ക്ക് ഇന്നും ചെയ്യാൻ കഴിയാത്തത് എന്താണ് എന്നതിൽ നമ്മൾ ആശങ്കപ്പെടണം; കാരണം നമ്മുടെ ഏറ്റവും മഹത്തായ സ്വപ്നങ്ങളെ യാഥാർത്ഥ്യമാക്കി മാറ്റാൻ പുതിയ, ബുദ്ധിയുള്ള യന്ത്രങ്ങളുടെ സഹായം നമുക്ക് ആവശ്യമായി വരും. നമ്മൾ പരാജയപ്പെടുകയാണെങ്കിൽ, അത് നമ്മുടെ യന്ത്രങ്ങൾ വളരെ ബുദ്ധിയുള്ളതുകൊണ്ടോ മതിയായത്ര ബുദ്ധിയില്ലാത്തതുകൊണ്ടോ അല്ല; മറിച്ച് നമ്മൾ ആത്മസംതൃപ്തരായിപ്പോയതുകൊണ്ടും നമ്മുടെ ലക്ഷ്യങ്ങളെ പരിമിതപ്പെടുത്തിയതുകൊണ്ടുമാണ്. നമ്മുടെ മാനവികത ഏതെങ്കിലും നൈപുണ്യത്താലല്ല നിർവചിക്കപ്പെടുന്നത് — ചുറ്റിക വീശുന്നതോ ചെസ്സ് കളിക്കുന്നതോ പോലെയുള്ള. ഒരു മനുഷ്യന് മാത്രമേ ചെയ്യാൻ കഴിയുന്ന ഒരു കാര്യമുണ്ട് — അത് സ്വപ്നം കാണുക എന്നതാണ്. അതുകൊണ്ട്, നമുക്ക് വലുതായി സ്വപ്നം കാണാം. നന്ദി.',
    },
    {
      id: 'u4-radha-just-radha',
      title: 'Radha, Just Radha',
      author: 'M. Mukundan',
      genre: 'Prose',
      summary:
        'A haunting story by M. Mukundan in which Radha suddenly finds herself unrecognized by Suresh, her neighbours, her parents, and the world around her.',
      fullChapterText:
        'When Radha left the campus and started walking home, she saw Suresh standing at the bus stop. She was delighted to see him. They had spent an hour yesterday evening walking along the beach, on the sands strewn with seashells, in the salty whispers of the wind. She never expected to run into him again so soon. She cut across the street and walked towards him. Suresh was staring off into the distance somewhere. It made her smile to think how glad he would be at the unplanned surprise of seeing her. Though she stopped right in front of him, he continued to stare off into space. He did not even notice her. She moved a little closer to him. Their shoulders touched. He looked directly at her. Then he moved over a little. There was not even a hint of surprise or joy on his face when he saw her. "Suresh!" Again, he turned and looked at her. "Suresh, where are you going?" He looked at her as though he did not understand. She pulled out a magazine from among the books pressed against her chest and said, "Look at this. ‘Ping’ is inside". She opened the magazine, found the page where Samuel Beckett’s work had been printed and held it out to him. He looked back and forth from her face to the magazine. "You read it first. Then I’ll read it," she said, holding the magazine out to him. He asked, "Who are you, girl?" She burst out laughing when she heard him. She forgot they were at the bus stop amid a small crowd of people. Still holding out the magazine, she said, "You go ahead and take this now. You can bring it with you when you come to my house on Saturday." "Saturday? Whose house?" "Dinner at my house saturday night? Ring a bell?" "I have no idea what you are talking about..." "All right, enough kidding around." The smile on her face, the smile that never went out, vanished. He turned to face her squarely and said in a serious tone, "Listen, are you playing around with me, or what? I’ve never seen you before in my life..." She did not understand what he was saying. His behaviour upset her. "It’s not me who’s playing around. It’s you." Her face was dour. "You must be mistaking me for someone else. I’m not the person you’re looking for." "Suresh. Aren’t you Suresh? Don’t you think I know who I’m talking to?" "I’m Suresh all right, but I don’t know you." "Oh, you don’t know me? You don’t know Radha?" "No." His voice deepened. "Two days ago, didn’t you come to my college and ask for me? And yesterday, didn’t we go to the beach together?" "No, I did not go to any college to see anyone. And I did not go to the beach with anyone either." Her face blanched. "Please go away," he said, "Can’t you see everyone staring?" He moved away from her. The bus arrived. Suresh got on the bus. The bus drove off through the crowded street and disappeared around the corner. She slid the magazine back in between her books and walked off, her head bowed. Everything will be okay, if I can just get home, she thought. When the main road ended, she walked along the red earth path to her house. She passed by Bhaskaran’s tea shop on the way. Bhaskaran lifted his head from his tea and looked at her. He asked Kannan Master, who was waiting for his tea. "Who’s that girl walking by?" Master shrugged and fanned out his fingers. Her house was just around the corner from Bhaskaran’s shop. As usual, her father had come home from the office and was sitting on the front porch in his easy chair reading the paper. When she entered the courtyard, her father lifted his head from the page, adjusted his glasses and looked straight at her. Her bowed head ascended the verandah. "Doesn’t she have to tell me? If she is not speaking, how am I supposed to know?" Her mother looked at her from head to toe and said, "It seems she’s from a good family. Poor girl!" "Dear... here. Sit here," her father said as he offered her a chair. She continued to stand there like a statue. "Yes... who are you, please?" her father said taking his glasses in hand, "I’m afraid I don’t know you..." Her chest heaved when she heard him. She froze in mid-step. "Where are you from? Have a seat... Madhavi!" "Daddy!" Her voice quivered. "Daddy?" Her father stood up from his chair and tightened his dhoti as he walked towards her. "Who are you, dear? Where are you from?" Unable to speak, she stood staring at her father’s face in utter confusion. "Madhavi!... Madhavi!" Her father went to the doorway. He stuck his head inside and bellowed for her mother. Her mother chirped quickly from somewhere inside. A couple of minutes later, after finishing her bath and changing her clothes, her mother came out with a red dot of sandal paste on her forehead. Her father approached her mother and said in a hushed voice, "Some girl. She doesn’t answer when I talk to her. Something must have happened. I don’t know..." "She didn’t say where she was from?" Her mother came over and touched her shoulder, saying, "Please sit, dear." Her mother took her hand and sat her down in the chair. The hands that held her books were trembling. "What’s your name, dear? Where are you from?" "Mommy!" "Please tell us what your trouble is. We’ll do whatever we can to help you. Won’t we, Madhavi?" her father said looking at her mother. The books in her hands slipped and fell to the floor and scattered around her feet. "Why are you saying this to me, Daddy? I don’t understand..." "Daddy?" Her father looked at her with surprise. "Am I your daddy?" "Why are you tormenting me like this? I can’t stand it!" "Who’s tormenting you, dear?" There was compassion in her mother’s voice. "Mommy, Daddy, don’t you know me? What’s happened to you... to everyone?! I can’t bear it... I can’t!" Her eyes filled with tears. Her mother and father stood there watching her, not understanding anything. She stood up from the chair and started to walk inside. She felt like running to her room upstairs and crying face down into her pillow. As she put a foot inside, her mother came forward and stopped her. "Where are you going?" "To my room. I want to lie down... I can’t bear this!" "Your room?" To her father, "I think something’s wrong with her mind." "We’re just going around in circles here..." her father said, wrenching his hands. "You’re the ones who are sick in the head. How can a mother and father not know their own daughter when they see her?!" Her face reddened with tears. "You are not our daughter." Amidst the tears and sobs, she said, "I’m Radha. Don’t you know Radha when you see her?" "You are not Radha." "I am Radha... Radha." "No... no..." "Mommy, haven’t you cooked rice for me these past eighteen years? How can you say such things?" Her mother said nothing but looked at her in sorrow and sympathy. "Daddy, wasn’t it you who performed my writing ceremony? Wasn’t it you who sacrificed your sleep to help me with my math at the exam? Wasn’t it you who took me to the cinema last Sunday? How could you forget all this?" He touched her shoulders and said with a smile, "Excellent! What wonderful fairy tales you tell!" "Fairy tales?!" Her viscous tears erased her mother and father standing before her. Her father returned to his chair and placed his glasses on his nose. "Please tell us where you are from and what you want. We’ll do what we can for you. Enough of the games." "It’s already sunset. I think you should stay here tonight and then tomorrow you can go wherever you want to go." "Where am I supposed to go? This is my home!" "This is not your home." "Madhavi, don’t say any more. It’s only because her mind is unstable that she’s saying all this..." "If you don’t want to stay here tonight, then you should get going. If you need to be somewhere before dark, go ahead and go," her mother said. Her father turned back to his newspaper. "Where will I go, Mommy? I have no one except you and Daddy..." She could not continue. Misery clutched her throat. She stood crying on the porch for several minutes. Her father did not take his eyes off the newspaper. Her mother leaned quietly against the wall. Empty distress crept across her mother’s paled face. Realising this, she wiped her eyes with her palms. Her quivering legs slowly stepped down; she exited the courtyard; she stepped out onto the street and walked away. Oil lamps burned in the windows of the houses along the street. Children reciting the names of gods stopped to give her a glance of unfamiliarity. Birds returning to their nests looked down on the stranger. Trees swayed in the whistling ocean gusts. The sea crashed against the shore. Darkness poured across the sky and the land, filling them. The birds, the trees, the ocean gusts, the sky, the land—in a single voice, they sang: "You are not Radha. We know you not."',
      fullMalayalamTranslation:
        'രാധ ക്യാമ്പസിൽ നിന്ന് ഇറങ്ങി വീട്ടിലേക്ക് നടക്കാൻ തുടങ്ങിയപ്പോൾ ബസ് സ്റ്റോപ്പിൽ സുരേഷ് നിൽക്കുന്നത് അവൾ കണ്ടു. അവനെ കണ്ടതിൽ അവൾക്ക് അതിയായ സന്തോഷമായി. ഇന്നലെ വൈകുന്നേരം കക്കകൾ ചിതറിക്കിടക്കുന്ന മണലിലൂടെ, കാറ്റിന്റെ ഉപ്പുരസമുള്ള മന്ത്രിക്കലുകൾക്കിടയിൽ കടൽത്തീരത്തുകൂടി അവർ ഒരു മണിക്കൂർ നടന്നിരുന്നു. ഇത്ര പെട്ടെന്ന് അവനെ വീണ്ടും കാണുമെന്ന് അവൾ ഒരിക്കലും പ്രതീക്ഷിച്ചിരുന്നില്ല. അവൾ തെരുവിന് കുറുകെ കടന്ന് അവന്റെ അടുത്തേക്ക് നടന്നു. സുരേഷ് എവിടെയോ ദൂരേക്ക് നോക്കിനിൽക്കുകയായിരുന്നു. തന്നെ അപ്രതീക്ഷിതമായി കാണുമ്പോൾ അവന് എത്രമാത്രം സന്തോഷമാകുമെന്ന് ഓർത്തപ്പോൾ അവളുടെ മുഖത്ത് പുഞ്ചിരി വിടർന്നു. അവൾ അവന്റെ തൊട്ടുമുന്നിൽ വന്നു നിന്നിട്ടും അവൻ ശൂന്യതയിലേക്ക് തന്നെ നോക്കിനിന്നു. അവൻ അവളെ ശ്രദ്ധിച്ചതേയില്ല. അവൾ അവനോട് അല്പം കൂടി അടുത്തുനിന്നു. അവരുടെ തോളുകൾ തമ്മിൽ സ്പർശിച്ചു. അവൻ നേരെ അവളെ നോക്കി. എന്നിട്ട് അല്പം മാറിനിന്നു. അവളെ കണ്ടപ്പോൾ അവന്റെ മുഖത്ത് അത്ഭുതത്തിന്റെയോ സന്തോഷത്തിന്റെയോ ഒരു ലാഞ്ചന പോലുമുണ്ടായിരുന്നില്ല. “സുരേഷ്!” വീണ്ടും അവൻ തിരിഞ്ഞ് അവളെ നോക്കി. “സുരേഷ്, എങ്ങോട്ടാണ് പോകുന്നത്?” ഒന്നും മനസ്സിലാകാത്തതുപോലെ അവൻ അവളെ നോക്കി. നെഞ്ചോട് ചേർത്തുപിടിച്ചിരുന്ന പുസ്തകങ്ങൾക്കിടയിൽ നിന്ന് അവൾ ഒരു മാസിക പുറത്തെടുത്ത് പറഞ്ഞു, “ഇത് നോക്കൂ. ഇതിനുള്ളിൽ ‘പിങ്’ ഉണ്ട്.” അവൾ മാസിക തുറന്ന് സാമുവൽ ബെക്കറ്റിന്റെ കൃതി അച്ചടിച്ച പേജ് കണ്ടെത്തി അവന് നേരെ നീട്ടി. അവൻ അവളുടെ മുഖത്തേക്കും മാസികയിലേക്കും മാറിമാറി നോക്കി. “ആദ്യം താൻ വായിക്കൂ. എന്നിട്ട് ഞാൻ വായിക്കാം,” മാസിക അവന് നേരെ നീട്ടിക്കൊണ്ട് അവൾ പറഞ്ഞു. അവൻ ചോദിച്ചു, “നീ ആരാണ് പെൺകുട്ടീ?” അവന്റെ വാക്കുകൾ കേട്ടപ്പോൾ അവൾ പൊട്ടിച്ചിരിച്ചു. ഒരു ചെറിയ ആൾക്കൂട്ടത്തിനിടയിൽ ബസ് സ്റ്റോപ്പിലാണ് തങ്ങൾ നിൽക്കുന്നതെന്ന് അവൾ മറന്നുപോയി. മാസിക നീട്ടിപ്പിടിച്ചുകൊണ്ടുതന്നെ അവൾ പറഞ്ഞു, “ഇപ്പോൾ ഇത് എടുത്തോളൂ. ശനിയാഴ്ച എന്റെ വീട്ടിൽ വരുമ്പോൾ ഇത് കൊണ്ടുവന്നാൽ മതി.” “ശനിയാഴ്ചയോ? ആരുടെ വീട്ടിൽ?” “ശനിയാഴ്ച രാത്രി എന്റെ വീട്ടിലെ അത്താഴം? ഓർമ്മ വരുന്നില്ലേ?” “നീ എന്താണ് പറയുന്നതെന്ന് എനിക്ക് ഒരു പിടിയുമില്ല...” “ശരി, തമാശ മതി.” ഒരിക്കലും മായാതിരുന്ന അവളുടെ മുഖത്തെ പുഞ്ചിരി മാഞ്ഞുപോയി. അവൻ അവൾക്ക് നേരെ തിരിഞ്ഞ് ഗൗരവമായ സ്വരത്തിൽ പറഞ്ഞു, “നോക്കൂ, നീ എന്നെ കളിപ്പിക്കുകയാണോ, അതോ മറ്റെന്തെങ്കിലുമാണോ? എന്റെ ജീവിതത്തിൽ ഇതിനുമുമ്പ് ഞാൻ നിന്നെ കണ്ടിട്ടേയില്ല...” അവൻ എന്താണ് പറയുന്നതെന്ന് അവൾക്ക് മനസ്സിലായില്ല. അവന്റെ പെരുമാറ്റം അവളെ വിഷമിപ്പിച്ചു. “കളിപ്പിക്കുന്നത് ഞാനല്ല. താനാണ്.” അവളുടെ മുഖം കടുപ്പമുള്ളതായി. “നീ എന്നെ മറ്റാരോ ആണെന്ന് തെറ്റിദ്ധരിക്കുകയാണ്. നീ അന്വേഷിക്കുന്ന ആളല്ല ഞാൻ.” “സുരേഷ്. താൻ സുരേഷ് അല്ലേ? ഞാൻ ആരോടാണ് സംസാരിക്കുന്നതെന്ന് എനിക്കറിയില്ലെന്നാണോ കരുതുന്നത്?” “ഞാൻ സുരേഷ് തന്നെയാണ്, പക്ഷേ എനിക്ക് നിന്നെ അറിയില്ല.” “ഓ, എന്നെ അറിയില്ലേ? രാധയെ അറിയില്ലേ?” “ഇല്ല.” അവന്റെ ശബ്ദം ഗൗരവമുള്ളതായി. “രണ്ട് ദിവസം മുമ്പ് താൻ എന്റെ കോളേജിൽ വന്ന് എന്നെ അന്വേഷിച്ചില്ലേ? ഇന്നലെ നമ്മൾ ഒരുമിച്ച് ബീച്ചിൽ പോയില്ലേ?” “ഇല്ല, ആരെയും കാണാൻ ഞാൻ ഒരു കോളേജിലും പോയിട്ടില്ല. ആരുടെയും കൂടെ ഞാൻ ബീച്ചിലും പോയിട്ടില്ല.” അവളുടെ മുഖം വിളറിപ്പോയി. “ദയവായി പോകൂ,” അവൻ പറഞ്ഞു, “എല്ലാവരും തുറിച്ചുനോക്കുന്നത് കാണുന്നില്ലേ?” അവൻ അവളിൽ നിന്ന് അകന്നുമാറി. ബസ് വന്നു. സുരേഷ് ബസ്സിൽ കയറി. തിരക്കേറിയ തെരുവിലൂടെ ബസ് ഓടിപ്പോയി വളവ് തിരിഞ്ഞ് മറഞ്ഞു. അവൾ മാസിക തിരികെ പുസ്തകങ്ങൾക്കിടയിലേക്ക് തിരുകിവച്ച് തലകുനിച്ച് നടന്നു. വീട്ടിലെത്തിയാൽ എല്ലാം ശരിയാകും എന്ന് അവൾ കരുതി. പ്രധാന റോഡ് അവസാനിച്ചപ്പോൾ, വീട്ടിലേക്കുള്ള ചെമ്മൺ പാതയിലൂടെ അവൾ നടന്നു. വഴിയിൽ ഭാസ്കരന്റെ ചായക്കട കടന്നുപോയി. ഭാസ്കരൻ ചായയിൽ നിന്ന് തലയുയർത്തി അവളെ നോക്കി. ചായയ്ക്കായി കാത്തുനിന്ന കണ്ണൻ മാസ്റ്ററോട് അയാൾ ചോദിച്ചു. “ആ നടന്നുപോകുന്ന പെൺകുട്ടി ആരാണ്?” മാസ്റ്റർ തോളുയർത്തി വിരലുകൾ വിടർത്തിക്കാട്ടി. ഭാസ്കരന്റെ കടയുടെ തൊട്ടടുത്ത വളവിലായിരുന്നു അവളുടെ വീട്. പതിവുപോലെ അച്ഛൻ ഓഫീസിൽ നിന്ന് വീട്ടിലെത്തി പൂമുഖത്തെ ചാരുകസേരയിലിരുന്ന് പത്രം വായിക്കുകയായിരുന്നു. അവൾ മുറ്റത്തേക്ക് കടന്നപ്പോൾ അച്ഛൻ പേജിൽ നിന്ന് തലയുയർത്തി കണ്ണട ശരിയാക്കി അവളെ നേരെ നോക്കി. കുനിഞ്ഞ തലയോടെ അവൾ വരാന്തയിലേക്ക് കയറി. “അവൾ എന്നോട് പറയണ്ടേ? അവൾ സംസാരിക്കുന്നില്ലെങ്കിൽ ഞാൻ എങ്ങനെയാണ് അറിയുക?” അമ്മ അവളെ അടിമുടി നോക്കിയിട്ട് പറഞ്ഞു, “നല്ല കുടുംബത്തിലെ കുട്ടിയാണെന്ന് തോന്നുന്നു. പാവം പെൺകുട്ടി!” “മോളേ... ഇവിടെ. ഇവിടെ ഇരിക്കൂ,” ഒരു കസേര നീക്കിക്കൊടുത്തുകൊണ്ട് അച്ഛൻ പറഞ്ഞു. അവൾ ഒരു പ്രതിമ പോലെ അവിടെത്തന്നെ നിന്നു. “അതെ... ദയവായി പറയൂ, നീ ആരാണ്?” കണ്ണട കൈയിലെടുത്തുകൊണ്ട് അച്ഛൻ പറഞ്ഞു, “എനിക്ക് നിന്നെ അറിയാമെന്ന് തോന്നുന്നില്ല...” അച്ഛന്റെ വാക്കുകൾ കേട്ടപ്പോൾ അവളുടെ നെഞ്ച് ഉയർന്നുതാണു. അവൾ നിന്ന നിൽപ്പിൽ മരവിച്ചുപോയി. “നീ എവിടെ നിന്നാണ് വരുന്നത്? ഇരിക്കൂ... മാധവീ!” “ഡാഡീ!” അവളുടെ ശബ്ദം വിറച്ചു. “ഡാഡിയോ?” അച്ഛൻ കസേരയിൽ നിന്ന് എഴുന്നേറ്റ് മുണ്ട് മുറുക്കിയുടുത്തുകൊണ്ട് അവളുടെ അടുത്തേക്ക് നടന്നു. “നീ ആരാണ് മോളേ? എവിടെ നിന്നാണ് വരുന്നത്?” സംസാരിക്കാനാകാതെ, തികഞ്ഞ ആശയക്കുഴപ്പത്തോടെ അവൾ അച്ഛന്റെ മുഖത്തേക്ക് ഉറ്റുനോക്കി നിന്നു. “മാധവീ!... മാധവീ!” അച്ഛൻ വാതിൽപ്പടിയിലേക്ക് ചെന്നു. തല അകത്തേക്കിട്ട് അമ്മയെ ഉച്ചത്തിൽ വിളിച്ചു. അകത്ത് എവിടെനിന്നോ അമ്മ വേഗം മറുപടി പറഞ്ഞു. ഏതാനും മിനിറ്റുകൾക്ക് ശേഷം, കുളികഴിഞ്ഞ് വസ്ത്രം മാറി, നെറ്റിയിൽ ചുവന്ന ചന്ദനക്കുറിയുമായി അമ്മ പുറത്തേക്ക് വന്നു. അച്ഛൻ അമ്മയുടെ അടുത്തേക്ക് ചെന്ന് പതിഞ്ഞ ശബ്ദത്തിൽ പറഞ്ഞു, “ഏതോ ഒരു പെൺകുട്ടി. ഞാൻ സംസാരിക്കുമ്പോൾ അവൾ മറുപടി പറയുന്നില്ല. എന്തോ സംഭവിച്ചിട്ടുണ്ട്. എനിക്കറിയില്ല...” “അവൾ എവിടെ നിന്നാണെന്ന് പറഞ്ഞില്ലേ?” അമ്മ അടുത്ത് വന്ന് അവളുടെ തോളിൽ തൊട്ടുകൊണ്ട് പറഞ്ഞു, “ദയവായി ഇരിക്കൂ, മോളേ.” അമ്മ അവളുടെ കൈപിടിച്ച് കസേരയിലിരുത്തി. പുസ്തകങ്ങൾ പിടിച്ചിരുന്ന അവളുടെ കൈകൾ വിറയ്ക്കുകയായിരുന്നു. “നിന്റെ പേരെന്താണ് മോളേ? എവിടെ നിന്നാണ് വരുന്നത്?” “മമ്മീ!” “നിന്റെ വിഷമം എന്താണെന്ന് ദയവായി ഞങ്ങളോട് പറയൂ. നിന്നെ സഹായിക്കാൻ കഴിയുന്നതെല്ലാം ഞങ്ങൾ ചെയ്യാം. അല്ലേ, മാധവീ?” അമ്മയെ നോക്കിക്കൊണ്ട് അച്ഛൻ പറഞ്ഞു. അവളുടെ കൈയിലിരുന്ന പുസ്തകങ്ങൾ വഴുതി താഴെ വീണ് കാലുകൾക്ക് ചുറ്റും ചിതറി. “എന്തിനാണ് ഡാഡി എന്നോട് ഇങ്ങനെയൊക്കെ പറയുന്നത്? എനിക്ക് മനസ്സിലാകുന്നില്ല...” “ഡാഡിയോ?” അച്ഛൻ അത്ഭുതത്തോടെ അവളെ നോക്കി. “ഞാൻ നിന്റെ ഡാഡിയാണോ?” “എന്തിനാണ് എന്നെ ഇങ്ങനെ പീഡിപ്പിക്കുന്നത്? എനിക്കിത് സഹിക്കാൻ കഴിയുന്നില്ല!” “ആരാണ് നിന്നെ പീഡിപ്പിക്കുന്നത് മോളേ?” അമ്മയുടെ ശബ്ദത്തിൽ അനുകമ്പയുണ്ടായിരുന്നു. “മമ്മീ, ഡാഡീ, നിങ്ങൾക്ക് എന്നെ അറിയില്ലേ? നിങ്ങൾക്കും... എല്ലാവർക്കും എന്താണ് സംഭവിച്ചത്?! എനിക്കിത് താങ്ങാൻ കഴിയുന്നില്ല... കഴിയുന്നില്ല!” അവളുടെ കണ്ണുകൾ നിറഞ്ഞൊഴുകി. ഒന്നും മനസ്സിലാകാതെ അമ്മയും അച്ഛനും അവളെ നോക്കി അവിടെ നിന്നു. അവൾ കസേരയിൽ നിന്ന് എഴുന്നേറ്റ് അകത്തേക്ക് നടക്കാൻ തുടങ്ങി. മുകളിലത്തെ തന്റെ മുറിയിലേക്ക് ഓടിച്ചെന്ന് തലയിണയിൽ മുഖം പൂഴ്ത്തി കരയാൻ അവൾക്ക് തോന്നി. അവൾ അകത്തേക്ക് കാൽ വച്ചപ്പോൾ അമ്മ മുന്നോട്ട് വന്ന് അവളെ തടഞ്ഞു. “നീ എങ്ങോട്ടാണ് പോകുന്നത്?” “എന്റെ മുറിയിലേക്ക്. എനിക്ക് കിടക്കണം... എനിക്കിത് സഹിക്കാൻ വയ്യ!” “നിന്റെ മുറിയോ?” അച്ഛനോടായി, “അവളുടെ മനസ്സിന് എന്തോ തകരാറുണ്ടെന്ന് തോന്നുന്നു.” “നമ്മൾ ഇവിടെ വെറുതെ വട്ടം കറങ്ങുകയാണ്...” കൈകൾ തിരുമ്മിക്കൊണ്ട് അച്ഛൻ പറഞ്ഞു. “നിങ്ങൾക്കാണ് തലയ്ക്ക് സുഖമില്ലാത്തത്. സ്വന്തം മകളെ കാണുമ്പോൾ ഒരു അമ്മയ്ക്കും അച്ഛനും എങ്ങനെ തിരിച്ചറിയാതിരിക്കാൻ കഴിയും?!” കരച്ചിൽ കൊണ്ട് അവളുടെ മുഖം ചുവന്നു. “നീ ഞങ്ങളുടെ മകളല്ല.” കണ്ണീരിനും ഏങ്ങലടികൾക്കും ഇടയിൽ അവൾ പറഞ്ഞു, “ഞാൻ രാധയാണ്. രാധയെ കാണുമ്പോൾ നിങ്ങൾക്ക് തിരിച്ചറിയാൻ കഴിയുന്നില്ലേ?” “നീ രാധയല്ല.” “ഞാൻ രാധയാണ്... രാധ.” “അല്ല... അല്ല...” “മമ്മീ, കഴിഞ്ഞ പതിനെട്ട് വർഷമായി എനിക്ക് ചോറ് വച്ചുതന്നത് മമ്മിയല്ലേ? എങ്ങനെയാണ് ഇങ്ങനെയൊക്കെ പറയാൻ കഴിയുന്നത്?” അമ്മ ഒന്നും മിണ്ടാതെ സങ്കടത്തോടെയും സഹതാപത്തോടെയും അവളെ നോക്കി. “ഡാഡീ, എന്റെ എഴുത്തിനിരുത്ത് ചടങ്ങ് നടത്തിയത് ഡാഡിയല്ലേ? പരീക്ഷയ്ക്ക് കണക്ക് പഠിപ്പിക്കാൻ ഉറക്കം ത്യജിച്ചത് ഡാഡിയല്ലേ? കഴിഞ്ഞ ഞായറാഴ്ച എന്നെ സിനിമയ്ക്ക് കൊണ്ടുപോയത് ഡാഡിയല്ലേ? ഇതെല്ലാം എങ്ങനെ മറക്കാൻ കഴിയും?” അവൻ അവളുടെ തോളിൽ തൊട്ട് പുഞ്ചിരിച്ചുകൊണ്ട് പറഞ്ഞു, “അതിഗംഭീരം! എത്ര മനോഹരമായ യക്ഷിക്കഥകളാണ് നീ പറയുന്നത്!” “യക്ഷിക്കഥകളോ?!” കട്ടിയുള്ള കണ്ണുനീർ അവളുടെ മുന്നിൽ നിന്നിരുന്ന അമ്മയെയും അച്ഛനെയും മായ്ച്ചുകളഞ്ഞു. അച്ഛൻ കസേരയിലേക്ക് മടങ്ങിപ്പോയി കണ്ണട മൂക്കിൽ വച്ചു. “ദയവായി നീ എവിടെ നിന്നാണെന്നും നിനക്ക് എന്താണ് വേണ്ടതെന്നും പറയൂ. ഞങ്ങൾക്ക് കഴിയുന്നത് ഞങ്ങൾ ചെയ്യാം. കളികൾ മതി.” “ഇപ്പോൾ തന്നെ സൂര്യാസ്തമയമായി. ഇന്ന് രാത്രി നീ ഇവിടെ തങ്ങുന്നതാണ് നല്ലതെന്ന് ഞാൻ കരുതുന്നു, നാളെ നിനക്ക് എവിടെ വേണമെങ്കിലും പോകാം.” “ഞാൻ എങ്ങോട്ടാണ് പോകേണ്ടത്? ഇതാണ് എന്റെ വീട്!” “ഇത് നിന്റെ വീടല്ല.” “മാധവീ, ഇനി ഒന്നും പറയണ്ട. മനസ്സിന് സ്ഥിരതയില്ലാത്തതുകൊണ്ട് മാത്രമാണ് അവൾ ഇങ്ങനെയൊക്കെ പറയുന്നത്...” “ഇന്ന് രാത്രി ഇവിടെ തങ്ങാൻ താൽപ്പര്യമില്ലെങ്കിൽ നീ പോകണം. ഇരുട്ടാകുന്നതിന് മുമ്പ് എവിടെയെങ്കിലും എത്താനുണ്ടെങ്കിൽ പൊയ്ക്കൊള്ളൂ,” അമ്മ പറഞ്ഞു. അച്ഛൻ വീണ്ടും പത്രത്തിലേക്ക് തിരിഞ്ഞു. “ഞാൻ എങ്ങോട്ട് പോകും മമ്മീ? എനിക്ക് മമ്മിയും ഡാഡിയുമല്ലാതെ ആരുമില്ല...” അവൾക്ക് തുടരാനായില്ല. ദുരിതം അവളുടെ തൊണ്ടയ്ക്ക് പിടിമുറുക്കി. അവൾ ഏതാനും മിനിറ്റുകൾ പൂമുഖത്ത് നിന്ന് കരഞ്ഞു. അച്ഛൻ പത്രത്തിൽ നിന്ന് കണ്ണെടുത്തില്ല. അമ്മ നിശബ്ദമായി ചുമരിൽ ചാരി നിന്നു. വിളറിയ അമ്മയുടെ മുഖത്ത് ശൂന്യമായ വേദന പടർന്നു. അത് മനസ്സിലാക്കിയ അവൾ കൈപ്പത്തികൾ കൊണ്ട് കണ്ണുകൾ തുടച്ചു. വിറയ്ക്കുന്ന കാലുകളോടെ അവൾ പതുക്കെ പടിയിറങ്ങി; മുറ്റത്ത് നിന്ന് പുറത്തുകടന്നു; തെരുവിലേക്ക് ഇറങ്ങി നടന്നുപോയി. തെരുവരികിലെ വീടുകളുടെ ജനാലകളിൽ എണ്ണവിളക്കുകൾ കത്തിനിന്നിരുന്നു. ദൈവനാമങ്ങൾ ജപിച്ചിരുന്ന കുട്ടികൾ അവളെ അപരിചിതത്വത്തോടെ ഒന്നു നോക്കാൻ നിർത്തി. കൂടുകളിലേക്ക് മടങ്ങുന്ന പക്ഷികൾ ആ അപരിചിതയെ താഴേക്ക് നോക്കി. ചൂളമടിക്കുന്ന സമുദ്രക്കാറ്റിൽ മരങ്ങൾ ആടിയുലഞ്ഞു. കടൽ തീരത്തേക്ക് ആഞ്ഞടിച്ചു. ഇരുട്ട് ആകാശത്തിലും ഭൂമിയിലും പരന്നൊഴുകി അവയെ നിറച്ചു. പക്ഷികളും മരങ്ങളും സമുദ്രക്കാറ്റും ആകാശവും ഭൂമിയും—ഒരൊറ്റ സ്വരത്തിൽ പാടി: “നീ രാധയല്ല. ഞങ്ങൾ നിന്നെ അറിയുന്നില്ല.”',
    },
  ];

  // Cached DOM nodes
  const dom = {
    mainView: document.getElementById('mainView'),
    homeBtn: document.getElementById('homeBtn'),
    soundToggleBtn: document.getElementById('soundToggleBtn'),
    soundIconWrap: document.getElementById('soundIconWrap'),
    soundLabel: document.getElementById('soundLabel'),
    noticeBanner: document.getElementById('noticeBanner'),
    noticeText: document.getElementById('noticeText'),
    closeNoticeBtn: document.getElementById('closeNoticeBtn'),
  };

  // Safely escape text inserted into HTML
  function escapeHtml(val) {
    return String(val ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // Display a dismissible banner message
  function showNotice(msg) {
    if (!dom.noticeBanner || !dom.noticeText) return;
    dom.noticeText.textContent = msg;
    dom.noticeBanner.classList.remove('hidden');
  }

  function hideNotice() {
    if (!dom.noticeBanner) return;
    dom.noticeBanner.classList.add('hidden');
  }

  // Resolve Malayalam meaning for a single English word token
  function getWordMeaning(rawWord) {
    if (!rawWord) return '';
    const cleaned = String(rawWord)
      .toLowerCase()
      .replace(/[^\p{L}\p{N}-]+/gu, '')
      .replace(/^-+|-+$/g, '');
    if (!cleaned) return '';
    if (WORD_ML_MAP[cleaned]) return WORD_ML_MAP[cleaned];
    if (cleaned.endsWith('s') && cleaned.length > 3 && WORD_ML_MAP[cleaned.slice(0, -1)]) {
      return WORD_ML_MAP[cleaned.slice(0, -1)];
    }
    return cleaned;
  }

  // Split chapter text into sentence segments at full stops
  function splitFullStopSentences(text) {
    const raw = String(text || '').trim();
    if (!raw) return [];
    const matches = raw.match(/[^.]+(?:\.+|$)/g) || [raw];
    return matches.map((s) => s.replace(/\s+/g, ' ').trim()).filter(Boolean);
  }

  // Cancel active speech synthesis and reset sentence highlights
  function stopSpeech() {
    try {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    } catch (err) {
      // Ignore speech synthesis cancel errors
    }
    state.isSpeaking = false;
    state.speakingMode = null;
    state.activeSentenceIndex = null;
    document.querySelectorAll('.full-stop-sentence-row').forEach((row) => {
      row.classList.remove('is-reading-sentence');
    });
    updateReaderButtons();
  }

  // Update header sound button appearance and status text
  function updateSoundButton() {
    if (!dom.soundToggleBtn || !dom.soundLabel || !dom.soundIconWrap) return;
    dom.soundToggleBtn.setAttribute('aria-pressed', String(state.soundEnabled));
    dom.soundLabel.textContent = state.soundEnabled ? 'Sound: ON' : 'Sound: OFF';

    if (state.soundEnabled) {
      dom.soundToggleBtn.className =
        'inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold bg-navy-900 text-white hover:bg-navy-800 transition cursor-pointer';
      dom.soundIconWrap.innerHTML =
        '<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path></svg>';
    } else {
      dom.soundToggleBtn.className =
        'inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold bg-slate-200 text-slate-800 hover:bg-slate-300 transition cursor-pointer';
      dom.soundIconWrap.innerHTML =
        '<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><line x1="23" y1="9" x2="17" y2="15"></line><line x1="17" y1="9" x2="23" y2="15"></line></svg>';
    }
  }

  // Update chapter reader control labels
  function updateReaderButtons() {
    const readBtn = document.getElementById('readAloudBtn');
    const readLabel = document.getElementById('readAloudLabel');
    if (readBtn && readLabel) {
      readBtn.setAttribute('aria-pressed', String(state.isSpeaking));
      readLabel.textContent = state.isSpeaking ? 'Stop Reading' : 'Read Aloud';
    }

    const fullReadLabel = document.getElementById('fullReadLabel');
    if (fullReadLabel) {
      fullReadLabel.textContent = state.fullReadEnabled ? 'Full Read: ON' : 'Full Read: OFF';
    }
  }

  // Load available speechSynthesis voices
  function refreshVoices() {
    try {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        state.availableVoices = window.speechSynthesis.getVoices() || [];
      }
    } catch (err) {
      state.availableVoices = [];
    }
  }

  // Read sentences aloud sequentially starting from startIdx
  function speakSentences(sentences, startIdx, modeTag) {
    if (!state.soundEnabled || !Array.isArray(sentences) || !sentences.length) return;

    const safeStart = Math.max(0, Math.min(startIdx || 0, sentences.length - 1));
    const queue = state.fullReadEnabled ? sentences.slice(safeStart) : [sentences[safeStart]];

    stopSpeech();

    if (!('speechSynthesis' in window) || typeof SpeechSynthesisUtterance === 'undefined') {
      showNotice('Speech synthesis is not supported in this browser.');
      return;
    }

    refreshVoices();
    const voice = state.availableVoices.find((v) => /^en[-_]/i.test(v.lang)) || null;

    state.isSpeaking = true;
    state.speakingMode = modeTag || 'read';
    updateReaderButtons();

    let idx = 0;
    const step = () => {
      if (!state.soundEnabled || !state.isSpeaking || idx >= queue.length) {
        stopSpeech();
        return;
      }

      const absIdx = safeStart + idx;
      state.activeSentenceIndex = absIdx;
      document.querySelectorAll('.full-stop-sentence-row').forEach((row) => {
        row.classList.toggle(
          'is-reading-sentence',
          Number(row.getAttribute('data-sentence-idx')) === absIdx
        );
      });

      try {
        const utter = new SpeechSynthesisUtterance(queue[idx]);
        utter.lang = voice ? voice.lang : 'en-IN';
        if (voice) utter.voice = voice;
        utter.rate = 0.95;
        utter.onend = () => {
          idx += 1;
          if (state.soundEnabled && state.isSpeaking) step();
          else stopSpeech();
        };
        utter.onerror = () => {
          idx += 1;
          if (state.soundEnabled && state.isSpeaking && idx < queue.length) step();
          else stopSpeech();
        };
        window.speechSynthesis.speak(utter);
      } catch (err) {
        stopSpeech();
      }
    };

    step();
  }

  // Wrap each word token with Malayalam tooltip data attributes
  function renderWordTokens(sentence) {
    return String(sentence || '')
      .split(/(\s+)/)
      .map((token) => {
        if (!token) return '';
        if (/^\s+$/.test(token)) return token;
        const meaning = getWordMeaning(token);
        return `<span class="isolated-word cursor-pointer px-0.5" tabindex="0" data-ml-meaning="${escapeHtml(
          meaning
        )}">${escapeHtml(token)}</span>`;
      })
      .join('');
  }

  // Render the Unit IV chapter selection view
  function renderHomeView() {
    stopSpeech();
    state.activeView = 'home';

    const q = state.searchQuery.trim().toLowerCase();
    const filtered = UNIT_CHAPTERS.filter((ch) => {
      const genreOk = state.selectedGenre === 'ALL' || ch.genre === state.selectedGenre;
      if (!genreOk) return false;
      if (!q) return true;
      return (
        ch.title.toLowerCase().includes(q) ||
        ch.author.toLowerCase().includes(q) ||
        ch.summary.toLowerCase().includes(q)
      );
    });

    dom.mainView.innerHTML = `
      <section class="mb-6 rounded-2xl bg-navy-900 text-white p-6 sm:p-8">
        <p class="text-xs font-bold uppercase tracking-wider text-blue-200 mb-2">
          Unit IV · Into the Unseen
        </p>
        <h1 class="text-2xl sm:text-3xl font-extrabold tracking-tight mb-2">
          Unit IV Chapters Reader
        </h1>
        <p class="text-sm sm:text-base text-blue-100 max-w-2xl leading-relaxed">
          Explore all chapters in Unit IV — Into the Unseen with full-stop sentence breakdowns, hover/tap Malayalam word meanings, audio read-aloud, and complete Malayalam translations.
        </p>
      </section>

      <section class="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div class="flex flex-wrap gap-2">
          ${['ALL', 'Prose', 'Poetry']
            .map((g) => {
              const active = state.selectedGenre === g;
              return `
                <button
                  type="button"
                  data-genre="${escapeHtml(g)}"
                  class="genre-btn px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition cursor-pointer ${
                    active
                      ? 'bg-royal-600 text-white'
                      : 'bg-white text-navy-900 border border-blue-100 hover:bg-royal-50'
                  }"
                >
                  ${g === 'ALL' ? 'All Chapters' : escapeHtml(g)}
                </button>
              `;
            })
            .join('')}
        </div>

        <input
          type="search"
          id="chapterSearch"
          value="${escapeHtml(state.searchQuery)}"
          placeholder="Search Unit IV chapter or author..."
          class="w-full sm:w-72 px-4 py-2.5 rounded-xl bg-white border border-blue-100 text-sm text-navy-900 focus:outline-none focus:ring-2 focus:ring-royal-500"
        />
      </section>

      <section class="grid grid-cols-1 md:grid-cols-2 gap-5">
        ${
          filtered.length
            ? filtered
                .map(
                  (ch) => `
              <article class="rounded-2xl bg-white border border-blue-100 p-5 flex flex-col justify-between hover:border-royal-500 transition">
                <div>
                  <div class="flex items-center justify-between gap-2 mb-2">
                    <span class="text-xs font-bold text-royal-600">Unit IV · Into the Unseen</span>
                    <span class="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-blue-50 text-navy-800">
                      ${escapeHtml(ch.genre)}
                    </span>
                  </div>
                  <h2 class="text-lg font-extrabold text-navy-900 mb-1">${escapeHtml(ch.title)}</h2>
                  <p class="text-xs font-semibold text-slate-500 mb-3">by ${escapeHtml(ch.author)}</p>
                  <p class="text-sm text-slate-700 leading-relaxed mb-5">${escapeHtml(ch.summary)}</p>
                </div>
                <button
                  type="button"
                  data-open="${escapeHtml(ch.id)}"
                  class="open-chapter-btn w-full py-2.5 px-4 rounded-xl bg-navy-900 text-white text-sm font-bold hover:bg-navy-800 transition cursor-pointer"
                >
                  Open Chapter
                </button>
              </article>
            `
                )
                .join('')
            : `<div class="col-span-full rounded-2xl bg-white border border-blue-100 p-8 text-center text-sm text-slate-600">
                No chapters found in Unit IV for your filter.
               </div>`
        }
      </section>
    `;

    document.querySelectorAll('.genre-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.selectedGenre = btn.getAttribute('data-genre') || 'ALL';
        renderHomeView();
      });
    });

    const searchEl = document.getElementById('chapterSearch');
    if (searchEl) {
      searchEl.addEventListener('input', (e) => {
        state.searchQuery = e.target.value || '';
        renderHomeView();
        const nextEl = document.getElementById('chapterSearch');
        if (nextEl) {
          nextEl.focus();
          nextEl.setSelectionRange(nextEl.value.length, nextEl.value.length);
        }
      });
    }

    document.querySelectorAll('.open-chapter-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-open');
        if (id) renderChapterView(id);
      });
    });
  }

  // Render an individual chapter reading view
  function renderChapterView(chapterId) {
    stopSpeech();
    const idx = UNIT_CHAPTERS.findIndex((c) => c.id === chapterId);
    const chapter = idx >= 0 ? UNIT_CHAPTERS[idx] : UNIT_CHAPTERS[0];
    state.activeView = 'chapter';
    state.selectedChapterId = chapter.id;

    const sentences = splitFullStopSentences(chapter.fullChapterText);
    const prevCh = idx > 0 ? UNIT_CHAPTERS[idx - 1] : null;
    const nextCh = idx < UNIT_CHAPTERS.length - 1 ? UNIT_CHAPTERS[idx + 1] : null;

    dom.mainView.innerHTML = `
      <div class="mb-5 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          id="backBtn"
          class="px-4 py-2 rounded-xl bg-white border border-blue-100 text-xs sm:text-sm font-bold text-navy-900 hover:bg-royal-50 transition cursor-pointer"
        >
          ← Unit IV Chapters
        </button>

        <div class="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            id="fullReadBtn"
            class="px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold bg-white border border-blue-200 text-navy-900 hover:bg-royal-50 transition cursor-pointer"
          >
            <span id="fullReadLabel">${
              state.fullReadEnabled ? 'Full Read: ON' : 'Full Read: OFF'
            }</span>
          </button>

          <button
            type="button"
            id="readAloudBtn"
            aria-pressed="false"
            class="px-4 py-2 rounded-xl text-xs sm:text-sm font-bold bg-royal-600 text-white hover:bg-royal-500 transition cursor-pointer"
          >
            <span id="readAloudLabel">Read Aloud</span>
          </button>
        </div>
      </div>

      <article class="rounded-2xl bg-white border border-blue-100 p-5 sm:p-7 mb-6">
        <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
          <span class="text-xs font-bold text-royal-600">Unit IV · Into the Unseen</span>
          <span class="text-xs font-semibold px-3 py-1 rounded-full bg-blue-50 text-navy-800">
            ${escapeHtml(chapter.genre)}
          </span>
        </div>
        <h1 class="text-2xl sm:text-3xl font-extrabold text-navy-900 mb-1">${escapeHtml(chapter.title)}</h1>
        <p class="text-sm font-medium text-slate-600 mb-3">by ${escapeHtml(chapter.author)}</p>
        <p class="text-sm sm:text-base text-slate-700 leading-relaxed mb-4">${escapeHtml(chapter.summary)}</p>

        <div class="rounded-xl bg-blue-50/70 border border-blue-100 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <span class="text-xs font-bold uppercase tracking-wide text-navy-800">
            Selected Word Meaning:
          </span>
          <span id="selectedWordInfo" class="text-xs sm:text-sm text-slate-700">
            Hover or tap any word to preview its Malayalam meaning.
          </span>
        </div>
      </article>

      <section class="mb-6 space-y-3">
        ${sentences
          .map(
            (s, sIdx) => `
          <div
            class="full-stop-sentence-row rounded-xl border border-blue-100 bg-white p-4 transition"
            data-sentence-idx="${sIdx}"
            data-sentence-text="${escapeHtml(s)}"
            tabindex="0"
          >
            <p class="text-sm sm:text-base font-medium text-navy-900 leading-relaxed">
              ${renderWordTokens(s)}
            </p>
          </div>
        `
          )
          .join('')}
      </section>

      <section class="mb-6 rounded-2xl bg-white border border-blue-100 p-5 sm:p-7">
        <h2 class="text-lg font-extrabold text-navy-900 mb-2">
          പൂർണ്ണമായ മലയാള വിവർത്തനം
        </h2>
        <p class="font-malayalam text-sm sm:text-base text-slate-800 leading-relaxed">
          ${escapeHtml(chapter.fullMalayalamTranslation)}
        </p>
      </section>

      <nav class="flex items-center justify-between gap-4 pt-2">
        ${
          prevCh
            ? `<button
                type="button"
                id="prevChBtn"
                class="px-4 py-2.5 rounded-xl bg-white border border-blue-100 text-xs sm:text-sm font-bold text-navy-900 hover:bg-royal-50 transition cursor-pointer"
              >
                ← ${escapeHtml(prevCh.title)}
              </button>`
            : '<span></span>'
        }
        ${
          nextCh
            ? `<button
                type="button"
                id="nextChBtn"
                class="px-4 py-2.5 rounded-xl bg-navy-900 text-white text-xs sm:text-sm font-bold hover:bg-navy-800 transition cursor-pointer"
              >
                ${escapeHtml(nextCh.title)} →
              </button>`
            : '<span></span>'
        }
      </nav>
    `;

    document.getElementById('backBtn')?.addEventListener('click', () => renderHomeView());

    document.getElementById('fullReadBtn')?.addEventListener('click', () => {
      state.fullReadEnabled = !state.fullReadEnabled;
      updateReaderButtons();
    });

    document.getElementById('readAloudBtn')?.addEventListener('click', () => {
      if (state.isSpeaking) {
        stopSpeech();
        return;
      }
      if (!state.soundEnabled) {
        showNotice('Sound is OFF. Turn Sound: ON in the top header to listen.');
        return;
      }
      speakSentences(sentences, 0, 'button');
    });

    document.getElementById('prevChBtn')?.addEventListener('click', () => {
      if (prevCh) renderChapterView(prevCh.id);
    });

    document.getElementById('nextChBtn')?.addEventListener('click', () => {
      if (nextCh) renderChapterView(nextCh.id);
    });

    const rows = Array.from(document.querySelectorAll('.full-stop-sentence-row'));
    rows.forEach((row, rIdx) => {
      row.addEventListener('mouseenter', () => {
        if (state.soundEnabled) speakSentences(sentences, rIdx, 'hover');
      });
      row.addEventListener('focusin', () => {
        if (state.soundEnabled) speakSentences(sentences, rIdx, 'hover');
      });
      row.addEventListener('mouseleave', (e) => {
        if (e.relatedTarget && row.contains(e.relatedTarget)) return;
        if (state.speakingMode === 'hover') stopSpeech();
      });
    });

    const infoEl = document.getElementById('selectedWordInfo');
    document.querySelectorAll('.isolated-word').forEach((wordEl) => {
      const showMeaning = (e) => {
        if (e) e.stopPropagation();
        document.querySelectorAll('.isolated-word.is-active-word').forEach((el) => {
          el.classList.remove('is-active-word');
        });
        wordEl.classList.add('is-active-word');
        const w = (wordEl.textContent || '').trim();
        const m = wordEl.getAttribute('data-ml-meaning') || getWordMeaning(w);
        if (infoEl) {
          infoEl.innerHTML = `<span class="font-bold text-navy-900">${escapeHtml(
            w
          )}</span> <span class="mx-1 text-slate-400">→</span> <span class="font-malayalam font-semibold text-royal-600">${escapeHtml(
            m
          )}</span>`;
        }
      };

      wordEl.addEventListener('mouseenter', showMeaning);
      wordEl.addEventListener('focus', showMeaning);
      wordEl.addEventListener('click', showMeaning);
      wordEl.addEventListener('touchstart', showMeaning, { passive: true });
    });
  }

  // Initialize top-level controls and render initial view
  function init() {
    updateSoundButton();
    refreshVoices();
    try {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.addEventListener('voiceschanged', refreshVoices);
      }
    } catch (err) {
      // Ignore voiceschanged listener errors
    }

    dom.homeBtn?.addEventListener('click', () => renderHomeView());
    dom.closeNoticeBtn?.addEventListener('click', () => hideNotice());
    dom.soundToggleBtn?.addEventListener('click', () => {
      state.soundEnabled = !state.soundEnabled;
      if (!state.soundEnabled) stopSpeech();
      else hideNotice();
      updateSoundButton();
    });

    renderHomeView();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
```[cite: 2]

// script.js for Kerala Plus One English — Unit V: Tastes and Trails

const CHAPTER_TABS_EL = document.getElementById('chapter-tabs');
const CHAPTER_CARD_EL = document.getElementById('chapter-card');
const HOVER_TOGGLE_BTN = document.getElementById('hover-toggle-btn');
const HOVER_TOGGLE_DOT = document.getElementById('hover-toggle-dot');
const HOVER_TOGGLE_TEXT = document.getElementById('hover-toggle-text');
const HOVER_HINT_EL = document.getElementById('hover-hint');
const TOOLTIP_EL = document.getElementById('meaning-tooltip');
const TOOLTIP_ML_EL = document.getElementById('tt-malayalam');

let activeTermEl = null;

function splitIntoSentences(text) {
  const cleaned = text.trim();
  if (!cleaned) return [];

  const matches = cleaned.match(
    /[^.!?…]+(?:[.!?…]+(?:["”’')\]*])?|\s*$)/g
  );
  if (!matches) return [cleaned];

  return matches
    .map((s) => s.trim())
    .filter(Boolean);
}

function lookupWordMeaning(rawWord) {
  if (!rawWord) return null;

  const lower = rawWord
    .toLowerCase()
    .replace(/^[“"'(\[]+|[”"'.,!?;:)\]]+$/g, '');

  if (!lower) return null;

  if (WORD_DICTIONARY[lower]) {
    return WORD_DICTIONARY[lower];
  }

  // Handle common contractions like didn't -> didn, can't -> can
  const withoutApostrophe = lower.replace(/['’]t$/, 'n').replace(/['’].*$/, '');
  if (WORD_DICTIONARY[withoutApostrophe]) {
    return WORD_DICTIONARY[withoutApostrophe];
  }

  // Basic plural / verb stem fallbacks
  const candidates = [
    lower.endsWith('ies') ? `${lower.slice(0, -3)}y` : null,
    lower.endsWith('ves') ? `${lower.slice(0, -3)}f` : null,
    lower.endsWith('ves') ? `${lower.slice(0, -3)}fe` : null,
    lower.endsWith('es') ? lower.slice(0, -2) : null,
    lower.endsWith('s') ? lower.slice(0, -1) : null,
    lower.endsWith('ed') ? lower.slice(0, -2) : null,
    lower.endsWith('ed') ? lower.slice(0, -1) : null,
    lower.endsWith('ing') ? lower.slice(0, -3) : null,
    lower.endsWith('ing') ? `${lower.slice(0, -3)}e` : null,
    lower.endsWith('ly') ? lower.slice(0, -2) : null,
  ].filter(Boolean);

  for (const cand of candidates) {
    if (WORD_DICTIONARY[cand]) {
      return WORD_DICTIONARY[cand];
    }
  }

  return null;
}

function getSentenceMalayalamMeaning(sentence) {
  const trimmed = sentence.trim();
  if (SENTENCE_MEANINGS_ML[trimmed]) {
    return SENTENCE_MEANINGS_ML[trimmed];
  }

  // Normalize smart quotes / extra spaces for fallback matching
  const normalized = trimmed
    .replace(/[“”]/g, '"')
    .replace(/[’]/g, "'")
    .replace(/\s+/g, ' ');

  for (const [key, val] of Object.entries(SENTENCE_MEANINGS_ML)) {
    const normKey = key
      .replace(/[“”]/g, '"')
      .replace(/[’]/g, "'")
      .replace(/\s+/g, ' ');
    if (normKey === normalized) {
      return val;
    }
  }

  return null;
}

function renderTokenizedText(text) {
  const fragment = document.createDocumentFragment();
  const tokens = text.split(/(\s+)/);

  for (const token of tokens) {
    if (!token) continue;
    if (/^\s+$/.test(token)) {
      fragment.appendChild(document.createTextNode(token));
      continue;
    }

    const entry = lookupWordMeaning(token);
    if (entry) {
      const span = document.createElement('span');
      span.className = 'hover-term hover-word';
      span.textContent = token;
      span.dataset.malayalam = entry.malayalam;
      span.dataset.english = entry.english || '';
      span.dataset.tag = entry.tag || '';
      fragment.appendChild(span);
    } else {
      fragment.appendChild(document.createTextNode(token));
    }
  }

  return fragment;
}

function showTooltipForElement(targetEl, clientX, clientY) {
  if (!hoverEnabled || !targetEl) return;

  const ml = targetEl.dataset.malayalam;
  if (!ml) return;

  if (activeTermEl && activeTermEl !== targetEl) {
    activeTermEl.classList.remove('active-term');
  }
  activeTermEl = targetEl;
  activeTermEl.classList.add('active-term');

  const tag = targetEl.dataset.tag ? ` (${targetEl.dataset.tag})` : '';
  const en = targetEl.dataset.english ? `\n${targetEl.dataset.english}` : '';
  TOOLTIP_ML_EL.textContent = `${ml}${tag}${en}`;

  TOOLTIP_EL.classList.add('visible');

  const rect = targetEl.getBoundingClientRect();
  const tooltipRect = TOOLTIP_EL.getBoundingClientRect();
  const pad = 12;

  let left =
    typeof clientX === 'number'
      ? clientX - tooltipRect.width / 2
      : rect.left + rect.width / 2 - tooltipRect.width / 2;

  left = Math.max(pad, Math.min(left, window.innerWidth - tooltipRect.width - pad));

  let top =
    typeof clientY === 'number'
      ? clientY - tooltipRect.height - 14
      : rect.top - tooltipRect.height - 10;

  if (top < pad) {
    top =
      typeof clientY === 'number'
        ? Math.min(window.innerHeight - tooltipRect.height - pad, clientY + 18)
        : Math.min(window.innerHeight - tooltipRect.height - pad, rect.bottom + 10);
  }

  TOOLTIP_EL.style.left = `${Math.round(left)}px`;
  TOOLTIP_EL.style.top = `${Math.round(top)}px`;
}

function hideTooltip() {
  TOOLTIP_EL.classList.remove('visible');
  if (activeTermEl) {
    activeTermEl.classList.remove('active-term');
    activeTermEl = null;
  }
}

function renderTabs() {
  if (!CHAPTER_TABS_EL) return;
  CHAPTER_TABS_EL.innerHTML = '';

  CHAPTERS.forEach((chapter, index) => {
    const isActive = chapter.id === activeChapterId;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.setAttribute('aria-pressed', String(isActive));
    btn.className = isActive
      ? 'text-left rounded-2xl p-4 bg-[#0A2540] text-white border-2 border-[#0A2540] shadow-sm transition cursor-pointer'
      : 'text-left rounded-2xl p-4 bg-white text-black border border-black/20 hover:border-black transition cursor-pointer';

    btn.innerHTML = `
      <p class="text-[11px] uppercase tracking-[0.14em] font-bold ${isActive ? 'text-white/80' : 'text-black/60'}">
        Chapter ${chapter.num || index + 1}
      </p>
      <h2 class="text-sm sm:text-base font-extrabold mt-0.5 leading-snug">
        ${chapter.title}
      </h2>
      <p class="text-xs mt-1 ${isActive ? 'text-white/85' : 'text-black/70'}">
        ${chapter.author || ''}
      </p>
    `;

    btn.addEventListener('click', () => {
      if (activeChapterId !== chapter.id) {
        activeChapterId = chapter.id;
        hideTooltip();
        renderTabs();
        renderActiveChapter();
      }
    });

    CHAPTER_TABS_EL.appendChild(btn);
  });
}

function renderActiveChapter() {
  if (!CHAPTER_CARD_EL) return;
  const chapter = CHAPTERS.find((c) => c.id === activeChapterId) || CHAPTERS[0];
  CHAPTER_CARD_EL.innerHTML = '';

  // Chapter Header
  const headerDiv = document.createElement('div');
  headerDiv.className = 'border-b border-black/15 pb-4 space-y-1';

  const titleEl = document.createElement('h2');
  titleEl.className = 'text-2xl sm:text-3xl font-extrabold tracking-tight text-black title-hoverable inline-block px-1 -mx-1';
  titleEl.textContent = chapter.title;
  if (chapter.titleMeaning) {
    titleEl.dataset.malayalam = chapter.titleMeaning.malayalam;
    titleEl.dataset.english = chapter.titleMeaning.english || '';
    titleEl.dataset.tag = chapter.titleMeaning.tag || 'Title';
  }

  const metaEl = document.createElement('p');
  metaEl.className = 'text-sm font-medium text-black/75';
  metaEl.textContent = chapter.author ? `By ${chapter.author}` : '';

  headerDiv.appendChild(titleEl);
  if (chapter.author) headerDiv.appendChild(metaEl);
  CHAPTER_CARD_EL.appendChild(headerDiv);

  // Paragraphs & Sentence Boxes
  const proseContainer = document.createElement('div');
  proseContainer.className = 'chapter-prose space-y-5';

  (chapter.paragraphs || []).forEach((paragraphChunks) => {
    const fullParaText = (paragraphChunks || [])
      .map((chunk) => (typeof chunk === 'string' ? chunk : chunk.text || ''))
      .join(' ')
      .trim();

    if (!fullParaText) return;

    const paraGroup = document.createElement('div');
    paraGroup.className = 'space-y-3';

    const sentences = splitIntoSentences(fullParaText);
    sentences.forEach((sentence) => {
      const box = document.createElement('div');
      box.className = 'sentence-box';

      const sentTextDiv = document.createElement('div');
      sentTextDiv.appendChild(renderTokenizedText(sentence));
      box.appendChild(sentTextDiv);

      const mlMeaning = getSentenceMalayalamMeaning(sentence);
      if (mlMeaning) {
        const meaningDiv = document.createElement('div');
        meaningDiv.className = 'sentence-meaning';
        meaningDiv.style.display = hoverEnabled ? 'block' : 'none';
        meaningDiv.textContent = mlMeaning;
        box.appendChild(meaningDiv);
      }

      paraGroup.appendChild(box);
    });

    proseContainer.appendChild(paraGroup);
  });

  CHAPTER_CARD_EL.appendChild(proseContainer);

  // Full Malayalam Summary / Translation Section
  if (chapter.fullStoryMeaning) {
    const fullSection = document.createElement('section');
    fullSection.className = 'pt-5 border-t border-black/20 space-y-3';

    const fullHeading = document.createElement('h3');
    fullHeading.className = 'font-malayalam text-lg sm:text-xl font-bold text-black';
    fullHeading.textContent = 'പൂർണ്ണ മലയാള വിവർത്തനം / സംഗ്രഹം';

    const fullBody = document.createElement('div');
    fullBody.className = 'font-malayalam text-base leading-loose text-black space-y-3 bg-black/[0.02] p-4 sm:p-5 rounded-xl border border-black/15';

    chapter.fullStoryMeaning.split(/\n\s*\n/).forEach((para) => {
      const p = document.createElement('p');
      p.textContent = para.trim();
      fullBody.appendChild(p);
    });

    fullSection.appendChild(fullHeading);
    fullSection.appendChild(fullBody);
    CHAPTER_CARD_EL.appendChild(fullSection);
  }
}

function updateHoverModeUI() {
  document.body.classList.toggle('hover-mode-on', hoverEnabled);

  if (HOVER_TOGGLE_BTN) {
    HOVER_TOGGLE_BTN.setAttribute('aria-pressed', String(hoverEnabled));
  }
  if (HOVER_TOGGLE_DOT) {
    HOVER_TOGGLE_DOT.className = hoverEnabled
      ? 'w-2.5 h-2.5 rounded-full bg-emerald-400'
      : 'w-2.5 h-2.5 rounded-full bg-white/40';
  }
  if (HOVER_TOGGLE_TEXT) {
    HOVER_TOGGLE_TEXT.textContent = hoverEnabled
      ? 'അർത്ഥം കാണിക്കുക • Meaning: ON'
      : 'അർത്ഥം മറയ്ക്കുക • Meaning: OFF';
  }

  document.querySelectorAll('.sentence-meaning').forEach((el) => {
    el.style.display = hoverEnabled ? 'block' : 'none';
  });

  if (!hoverEnabled) {
    hideTooltip();
  }
}

function bindGlobalEvents() {
  if (HOVER_TOGGLE_BTN) {
    HOVER_TOGGLE_BTN.addEventListener('click', () => {
      hoverEnabled = !hoverEnabled;
      updateHoverModeUI();
    });
  }

  document.addEventListener('mouseover', (e) => {
    if (!hoverEnabled) return;
    const term = e.target.closest('.hover-term, .title-hoverable');
    if (term && term.dataset.malayalam) {
      showTooltipForElement(term, e.clientX, e.clientY);
    }
  });

  document.addEventListener('mousemove', (e) => {
    if (!hoverEnabled || !TOOLTIP_EL.classList.contains('visible')) return;
    const term = e.target.closest('.hover-term, .title-hoverable');
    if (term && term.dataset.malayalam) {
      showTooltipForElement(term, e.clientX, e.clientY);
    } else {
      hideTooltip();
    }
  });

  document.addEventListener('click', (e) => {
    const term = e.target.closest('.hover-term, .title-hoverable');
    if (term && term.dataset.malayalam) {
      if (!hoverEnabled) {
        hoverEnabled = true;
        updateHoverModeUI();
      }
      showTooltipForElement(term, e.clientX, e.clientY);
      return;
    }
    hideTooltip();
  });

  window.addEventListener('scroll', hideTooltip, { passive: true });
  window.addEventListener('resize', hideTooltip, { passive: true });
}

document.addEventListener('DOMContentLoaded', () => {
  renderTabs();
  renderActiveChapter();
  updateHoverModeUI();
  bindGlobalEvents();
});





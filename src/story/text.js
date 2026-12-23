// All narrative text: [English, Czech]. Set dressing (signs) is always Czech and lives in the zones.
export const CHAPTERS = [
  null,
  { time: '17:40', t: ['The Work Order', 'Příkaz k práci'] },
  { time: '18:30', t: ['Forty-One Places', 'Čtyřicet jedna míst'] },
  { time: '19:20', t: ['The Committee', 'Národní výbor'] },
  { time: '20:10', t: ['The Crow Hook', 'Háček s vránou'] },
  { time: '21:00', t: ['Number Seventeen', 'Číslo sedmnáct'] },
  { time: '21:50', t: ['Linex', 'Linex'] },
  { time: '22:50', t: ['The Drying Room', 'Sušárna'] },
  { time: '23:40', t: ['Midnight', 'Půlnoc'] },
];

export const ITEMS = {
  pliers: [['Lineman\'s pliers', 'Kombinačky'], ['Cuts chain, wire and lead seals.', 'Přestřihnou řetěz, drát i plombu.']],
  matches: [['Matches "Solo Sušice"', 'Zápalky Solo Sušice'], ['Half a box. Dry.', 'Půl krabičky. Suché.']],
  kTrafo: [['Key: TRAFO', 'Klíč TRAFO'], ['Transformer station, behind the pub.', 'Trafostanice za hospodou.']],
  kCellar: [['Key: SKLEP', 'Klíč SKLEP'], ['From the chairman\'s coat.', 'Z kabátu předsedy.']],
  kMnv: [['Key: MNV', 'Klíč MNV'], ['The village committee. It was wound into a hand.', 'Národní výbor. Byl zamotaný do ruky.']],
  kArchive: [['Key: ARCHIV', 'Klíč ARCHIV'], ['From the secretary\'s desk.', 'Ze stolu tajemnice.']],
  kSchool: [['Key: ŠKOLA', 'Klíč ŠKOLA'], ['Kept in a safe. Who locks a school in a safe?', 'Byl v trezoru. Kdo zamyká školu do trezoru?']],
  scissors: [['Tailor\'s shears', 'Krejčovské nůžky'], ['Cut thread. Always thread.', 'Stříhají nit. Vždycky jen nit.']],
  bulb: [['Projector lamp', 'Žárovka do promítačky'], ['24 V / 150 W, Tesla Holešovice.', '24 V / 150 W, Tesla Holešovice.']],
  musicbox: [['Music box', 'Hrací strojek'], ['Set it down playing. She will go to it.', 'Postav ho a nech hrát. Půjde za ním.']],
  spindle: [['Flyer and bobbin', 'Křídlo s cívkou'], ['Part of a spinning wheel.', 'Díl kolovratu.']],
  band: [['Drive band', 'Hnací šňůra'], ['Waxed linen cord, still supple.', 'Voskovaná lněná šňůra, pořád vláčná.']],
  treadle: [['Treadle', 'Šlapka'], ['Worn hollow by one small foot beside a larger one.', 'Prošlapaná jednou malou nohou vedle větší.']],
  pass: [['Marie\'s mill card', 'Mariina píchačka'], ['LINEX n. p., plant 04. Clock no. 217.', 'LINEX n. p., závod 04. Osobní číslo 217.']],
  kDryer: [['Key: SUŠÁRNA', 'Klíč SUŠÁRNA'], ['Heavy. Worn on one side only.', 'Těžký. Ohmataný jen z jedné strany.']],
  handwheel: [['Handwheel', 'Ruční kolo'], ['Fits the spindle of a pressure door.', 'Pasuje na vřeteno tlakových dveří.']],
  liftfuse: [['Lift fuse', 'Pojistka výtahu'], ['It was in a dead man\'s breast pocket.', 'Byla v náprsní kapse mrtvého.']],
  kRadio: [['Key: ROZHLAS', 'Klíč ROZHLAS'], ['The broadcasting room at the MNV.', 'Rozhlasová ústředna na MNV.']],
};
export const CONSUM = { flare: ['Flares', 'Světlice'], blade: ['Seam rippers', 'Páráčky'], tea: ['Hot tea', 'Horký čaj'], coal: ['Coal', 'Uhlí'] };

// style: paper | form | note | print
export const DOCS = {
  order: { s: 'form', t: ['Work Order 1204/78', 'Příkaz k práci 1204/78'], b: [
`ENERGY WORKS, district Šumperk
31 December 1978

Crew:   emergency line crew
Place:  HLUCHOV, transformer station TS 04
Fault:  village without power since 16:10
Task:   restore supply, report by radio

Note from the dispatcher:
The village is dark but the feeder meter still turns. Something out there is drawing power. Find out what.

Issued by: J. Kolář, dispatch

(The date has been typed over an older one.)`,
`ENERGETICKÉ ZÁVODY, okres Šumperk
31. prosince 1978

Četa:    pohotovostní
Místo:   HLUCHOV, trafostanice TS 04
Závada:  obec bez proudu od 16:10
Úkol:    obnovit dodávku, hlásit rádiem

Poznámka dispečera:
Obec je bez světla, ale elektroměr na přívodu se točí dál. Něco tam bere proud. Zjistěte co.

Vystavil: J. Kolář, dispečink

(Datum je přepsané přes starší.)`] },
  oldvan: { s: 'note', t: ['Frozen van', 'Zamrzlá dodávka'], b: [
`A Škoda 1203 under a metre of snow. Same yellow as yours. Same lettering on the side.

Through the glass: a thermos, two pairs of gloves, a work order on the dashboard. You can read only the last line.

"Issued by: J. Kolář, dispatch."

The tax sticker on the windscreen is from 1977.`,
`Škoda 1203 pod metrem sněhu. Stejná žlutá jako vaše. Stejný nápis na boku.

Za sklem termoska, dva páry rukavic a na palubce příkaz k práci. Přečíst jde jen poslední řádek.

„Vystavil: J. Kolář, dispečink."

Známka na předním skle je z roku 1977.`] },
  procedure: { s: 'print', t: ['Switching procedure TS 04', 'Postup zapnutí TS 04'], b: [
`After an outage bring the lines up in this order:

1.  STREET LIGHTING   (Osvětlení)
2.  SCHOOL            (Škola)
3.  PUB               (Hostinec)
4.  COMMITTEE         (MNV)

Wrong order trips the main breaker.

LINEX has its own feeder. It is never switched off from here.

Added in pencil:
"It is never switched off. I have tried."`,
`Po výpadku zapínat linky v tomto pořadí:

1.  OSVĚTLENÍ
2.  ŠKOLA
3.  HOSTINEC
4.  MNV

Při chybném pořadí vypadne hlavní jistič.

LINEX má vlastní přívod. Odtud se nikdy nevypíná.

Tužkou připsáno:
„Nejde vypnout. Zkoušel jsem to."`] },
  guests: { s: 'paper', t: ['Seating plan', 'Zasedací pořádek'], b: [
`NEW YEAR'S EVE 1978
Pub "U Lípy", start 18:00

Table 1: Hradil, chairman, and wife. Dr. Pokorný. Secretary Nováková.
Table 2: Linex, shifts A and B.
Table 3: Linex, shift C. Teacher Malá.
Table 4: Farm co-op.

Together: 41 persons.

At the bottom, in another hand:
"Set one more. A small one. By the stove.
She comes whether we set it or not."`,
`SILVESTR 1978
Hostinec U Lípy, začátek 18:00

Stůl 1: Hradil, předseda, s chotí. MUDr. Pokorný. Tajemnice Nováková.
Stůl 2: Linex, směny A a B.
Stůl 3: Linex, směna C. Učitelka Malá.
Stůl 4: JZD.

Celkem: 41 osob.

Dole jiným písmem:
„Prostřít ještě jedno. Malé. U kamen.
Přijde, ať prostřeme, nebo ne."`] },
  barnote: { s: 'note', t: ['Under the tap', 'Pod pípou'], b: [
`Vašek,

I'm in the kitchen, so you'll have to fetch the slivovice yourself. It's down in the cellar, behind the barrels. The chairman has the key, left pocket of his coat. The coat is in the cloakroom, just take it, he won't notice.

And don't be frightened down there. In the corner there are three bundles of flax. Wound up like that, in the dark they look like people. I stood them there myself this morning.

Three, Vašek. If you count more than three, leave the slivovice and come back up.

                         Jarmila`,
`Vašku,

jsem v kuchyni, pro slivovici si musíš dojít sám. Je dole ve sklepě za sudy. Klíč má předseda, v levé kapse kabátu. Kabát visí v šatně, klidně si ho vezmi, on si toho nevšimne.

A nelekni se tam. V rohu stojí tři snopy lnu. Jak jsou omotané, vypadají potmě jako lidi. Ráno jsem je tam postavila sama.

Tři, Vašku. Kdybys jich napočítal víc, nech slivovici slivovicí a pojď zpátky nahoru.

                         Jarmila`] },
  witness: { s: 'note', t: ['Wound figure', 'Omotaná postava'], b: [
`Flax, wound tight, layer on layer, by someone patient. Under it there is a coat. Under the coat something that was a person.

There is no face. Where the face was turned, it was turned away.

It does not move while you look at it.`,
`Len, pevně navinutý, vrstva na vrstvě, někým trpělivým. Pod ním kabát. Pod kabátem něco, co bývalo člověkem.

Tvář nemá. Tam, kam se díval, se díval stranou.

Dokud se na něj díváš, nehýbe se.`] },
  memo: { s: 'form', t: ['Memo: safe', 'Sdělení: trezor'], b: [
`To: Secretary Nováková
Re: safe in the chairman's office

Comrade secretary,
I changed the combination. I will not write it down. It is the day the whole village agreed on something, for once. Day and month.

You took the minutes. You will remember.

Hradil`,
`Komu: tajemnice Nováková
Věc: trezor v kanceláři předsedy

Soudružko tajemnice,
změnil jsem kombinaci. Psát ji nebudu. Je to den, kdy se celá vesnice jednou na něčem shodla. Den a měsíc.

Zápis jste dělala vy. Budete si pamatovat.

Hradil`] },
  minutes: { s: 'form', t: ['Minutes of an extraordinary meeting', 'Zápis z mimořádné schůze'], b: [
`Hluchov, 2 January 1969

Present: 41 citizens. Guest: a comrade from the district, who did not give his name.

Item 1. The Vrána family of No. 17 left the Republic illegally in the night of 31 December.
Item 2. Nobody saw them leave.
Item 3. Nobody heard anything.
Item 4. All present will confirm this by signature.

Discussion: none.
Voted: 41 for. Against: 0. Abstained: 0.

Minutes: Nováková`,
`Hluchov, 2. ledna 1969

Přítomno: 41 občanů. Host: soudruh z okresu, jméno neuvedl.

Bod 1. Rodina Vránova z č. p. 17 v noci na 1. ledna nezákonně opustila republiku.
Bod 2. Nikdo je odcházet neviděl.
Bod 3. Nikdo nic neslyšel.
Bod 4. Všichni přítomní to stvrdí podpisem.

Diskuse: žádná.
Hlasování: 41 pro. Proti: 0. Zdržel se: 0.

Zapsala: Nováková`] },
  statement: { s: 'form', t: ['The Statement', 'Prohlášení'], b: [
`We, the undersigned citizens of Hluchov, declare:

In the night of 31 December 1968 we heard no knocking.

[ forty-one signatures ]

The last one is small and slanted, squeezed in at the edge as if its owner hoped it would not fit:
J. Kolář, foreman, shift C.

Someone has drawn a line of red thread through the names of those already collected. Forty names are crossed. One is not.`,
`My, níže podepsaní občané Hluchova, prohlašujeme:

V noci na 1. ledna 1969 jsme neslyšeli žádné klepání.

[ čtyřicet jedna podpisů ]

Poslední je malý a šikmý, vmáčknutý na okraj, jako by jeho majitel doufal, že se nevejde:
J. Kolář, mistr, směna C.

Někdo protáhl červenou nit jmény těch, které už si odnesli. Čtyřicet jmen je proškrtnutých. Jedno ne.`] },
  rule: { s: 'note', t: ['Secretary\'s notebook', 'Zápisník tajemnice'], b: [
`What I have learned about her. For whoever comes next.

She spins. You hear the wheel. While you hear it, she is sitting.

When the wheel STOPS, she has got up. Put out your light. Get in a wardrobe, a locker, anything with a door. Do not run unless she has already seen you.

She does not see well. She hears everything. That is the joke of it, in a village called Hluchov. (hluchý: deaf)

She will not come near a burning stove. The mother's stove was out that night.`,
`Co jsem se o ní naučila. Pro toho, kdo přijde po mně.

Přede. Je slyšet kolovrat. Dokud ho slyšíš, sedí.

Když kolovrat ZMLKNE, vstala. Zhasni. Vlez do skříně, do plechovky, kamkoli s dveřmi. Neutíkej, dokud tě neviděla.

Vidí špatně. Slyší všechno. To je na tom to nejlepší, ve vsi, co se jmenuje Hluchov.

K rozpáleným kamnům nejde. Máma měla tu noc vyhaslo.`] },
  register: { s: 'form', t: ['House register, No. 17', 'Domovní evidence, č. p. 17'], b: [
`No. 17, VRÁNA

Josef Vrána, weaver. Died 1966, Linex, accident at work.
Marie Vránová, spinner, clock no. 217.

The third line has been cut out with a razor. Very neatly. The blade went through to the next page, and the next. Someone pressed hard.

Children: [        ]`,
`Č. p. 17, VRÁNA

Josef Vrána, tkadlec. Zemřel 1966, Linex, pracovní úraz.
Marie Vránová, přadlena, osobní číslo 217.

Třetí řádek je vyříznutý žiletkou. Velmi pečlivě. Čepel prošla na další stránku a na další. Někdo hodně tlačil.

Děti: [        ]`] },
  hook: { s: 'note', t: ['The last hook', 'Poslední háček'], b: [
`Every child has an animal over the hook, so the ones who cannot read yet can find their coat.

Hedgehog. Fox. Cat. Fish. Hare.

The last name has been sanded down to bare wood. Whoever did it left the picture.

A crow. In Czech, vrána.`,
`Každé dítě má nad háčkem zvířátko, aby svůj kabát našlo i to, které ještě neumí číst.

Ježek. Liška. Kočka. Ryba. Zajíc.

Poslední jméno je zbroušené až na dřevo. Obrázek ale nechali.

Vrána.`] },
  seats: { s: 'form', t: ['Seating plan, class 4', 'Zasedací pořádek, 4. třída'], b: [
`Class 4, school year 1968/69
Teacher: Malá

Window row, front to back:
    Petr,  [ empty ],  Lída
Door row, front to back:
    Honza,  Zdena

A note to myself:
The cabinet opens with the animals of the children who sat AROUND the empty place: the one in front, then the one behind, then the one who is missing.

I cannot throw her things away. I can only lock them up.`,
`4. třída, školní rok 1968/69
Učitelka: Malá

Řada u okna, zepředu:
    Petr,  [ prázdné ],  Lída
Řada u dveří, zepředu:
    Honza,  Zdena

Poznámka pro mě:
Skříň se otvírá zvířátky dětí, které seděly KOLEM prázdného místa: to před ní, pak to za ní, a pak ta, co chybí.

Její věci vyhodit nemůžu. Můžu je jenom zamknout.`] },
  drawing: { s: 'paper', t: ['Confiscated drawing', 'Zabavená kresba'], b: [
`A child's drawing in coloured pencil. A house with a stove. A woman at a spinning wheel. Behind the stove, drawn very lightly, as if to be polite, a thin grey lady with chicken feet.

On the back:
"Our kikimora. Mum says she looks after the house as long as we talk to her. Tanks came in August so I told her about it."

Signed in proud, joined-up letters:

        Anežka

In red ink: "Unsuitable theme. Parents to be informed."`,
`Dětská kresba pastelkami. Dům s kamny. Paní u kolovratu. Za kamny, naznačená jen slabě, jako ze slušnosti, hubená šedá paní se slepičíma nohama.

Na zadní straně:
„Naše kikimora. Máma říká, že se stará o dům, dokud si s ní povídáme. V srpnu přijely tanky, tak jsem jí to řekla."

Podepsáno pyšným psacím písmem:

        Anežka

Červeně: „Nevhodný námět. Vyrozumět rodiče."`] },
  slide: { s: 'print', t: ['Slide 4 of 4', 'Diapozitiv 4 ze 4'], b: [
`The first three slides are tractors.

The fourth: a doorway with an enamel number, 17. A woman with her hand on a girl's shoulder. The girl has moved during the exposure and has no face, only a pale smear, laughing.

On the frame in ink: "House 17, up the lane past the chapel. Autumn 1968."

Behind them in the dark of the hall there is a third figure. Nobody wrote anything about that.`,
`Na prvních třech jsou traktory.

Na čtvrtém dveře se smaltovaným číslem 17. Žena s rukou na rameni holčičky. Holčička se při snímání pohnula a nemá obličej, jen světlou šmouhu. Směje se.

Na rámečku inkoustem: „Č. p. 17, úvozem za kapličkou. Podzim 1968."

Za nimi ve tmě chodby stojí třetí postava. O té nikdo nic nenapsal.`] },
  teacher: { s: 'note', t: ['Letter never sent', 'Neodeslaný dopis'], b: [
`Dear Marie,

I marked her absent on the seventh of January. I had to mark something. Then a gentleman came and explained that one cannot be absent from a class one was never in, and he helped me with the register.

The children do not ask. That is what frightens me. They are nine years old and they already know not to ask.

Malá`,
`Milá Marie,

sedmého ledna jsem jí napsala absenci. Něco jsem napsat musela. Pak přišel pán a vysvětlil mi, že nemůže chybět ve třídě, do které nikdy nechodila, a s třídnicí mi pomohl.

Děti se neptají. To mě děsí. Je jim devět a už vědí, že se nemají ptát.

Malá`] },
  seal: { s: 'print', t: ['Official seal', 'Úřední pečeť'], b: [
`SEALED
Property of the Czechoslovak State.
Owners left the Republic illegally.

Entry forbidden.
District National Committee, 3 January 1969

Below, scratched into the paint from the inside of the door:
three short lines, over and over.`,
`ZAPEČETĚNO
Majetek československého státu.
Vlastníci nezákonně opustili republiku.

Vstup zakázán.
ONV, 3. ledna 1969

Pod tím, vyškrábané do barvy zevnitř dveří:
tři krátké čárky, pořád dokola.`] },
  tale: { s: 'print', t: ['Cutting from an almanac', 'Výstřižek z kalendáře'], b: [
`THE KIKIMORA

lives behind the stove. She looks like a thin old woman with the legs of a hen. At night she spins, and what she spins cannot be worn.

She keeps a house where she is spoken to. Where a wrong has been done and nobody speaks of it, she grows. She gathers silence as others gather flax.

She cannot be driven out. She may be answered.`,
`KIKIMORA

bydlí za pecí. Vypadá jako hubená stařena se slepičíma nohama. V noci přede, a co upřede, nedá se nosit.

Opatruje dům, kde se s ní mluví. Kde se stala křivda a mlčí se o ní, tam roste. Sbírá ticho, jako jiní sbírají len.

Vyhnat ji nejde. Dá se jí odpovědět.`] },
  diary1: { s: 'note', t: ['Marie\'s diary, December', 'Mariin deník, prosinec'], b: [
`20 December 1968
We print them on the mill's own duplicator, after shift. Two hundred sheets. Anežka folds. She is quicker than any of us.

29 December
Someone talked. I have moved the leaflets to the mill, dryer 3, nobody looks in there before New Year.

31 December
Search at the house at seven. Four men. Polite. Anežka slipped out the back while they were counting my spoons.
I know where she went. She went to save the papers.
They would not let me leave until morning.
They would not even let me light the stove.`,
`20. prosince 1968
Tiskneme je po šichtě na podnikovém cyklostylu. Dvě stě listů. Anežka skládá. Je rychlejší než my všichni.

29. prosince
Někdo mluvil. Letáky jsem přenesla do fabriky, sušárna 3, tam se do Nového roku nikdo nepodívá.

31. prosince
V sedm domovní prohlídka. Čtyři. Slušní. Anežka vyklouzla zadem, když mi počítali lžíce.
Vím, kam šla. Šla zachránit papíry.
Do rána mě nepustili.
Ani zatopit mi nedovolili.`] },
  diary2: { s: 'note', t: ['Marie\'s diary, last page', 'Mariin deník, poslední strana'], b: [
`They say I have no daughter. They say it kindly. The doctor says it too. They have a paper with forty-one names.

So I sat down behind the stove, where she used to sit and talk to the old one, and I asked.

I said: they have taken her name. Take theirs.

She put her hand on the wheel beside my hand.

I do not think I will be needing the card for the mill any more. She knows the way.`,
`Říkají, že žádnou dceru nemám. Říkají to vlídně. Říká to i doktor. Mají na to papír se čtyřiceti jedna jmény.

Tak jsem si sedla za kamna, kde sedávala a povídala si s tou starou, a poprosila jsem.

Řekla jsem: vzali jí jméno. Vezmi jim jejich.

Položila ruku na kolovrat vedle mojí.

Píchačku do fabriky už asi potřebovat nebudu. Cestu zná.`] },
  porter: { s: 'form', t: ['Porter\'s log', 'Kniha vrátnice'], b: [
`31 Dec 1968
20:40  Child ran through the gate. Told foreman Kolář.
21:05  Kolář: "I will look."
21:20  Kolář: "Nobody there." Did not look at me.
23:50  Knocking in the pipes, hall C.
01:30  Knocking.
03:00  Knocking. Reported to director. Director: "Air in the ducts."
04:10  Quiet.

Every page after this one is blank, except that somebody has gone on filling in the times.`,
`31. 12. 1968
20:40  Vrátnicí proběhlo dítě. Hlášeno mistru Kolářovi.
21:05  Kolář: „Podívám se."
21:20  Kolář: „Nikdo tam není." Nepodíval se na mě.
23:50  Klepání v potrubí, hala C.
01:30  Klepání.
03:00  Klepání. Hlášeno řediteli. Ředitel: „Vzduch v kanálech."
04:10  Ticho.

Všechny další strany jsou prázdné, jen časy někdo vyplňuje dál.`] },
  shift: { s: 'form', t: ['Shift book, hall C', 'Směnová kniha, hala C'], b: [
`31 December 1968, night
Foreman: J. Kolář

Dryer 3 started 21:15 on the order of the director. Programme: 7 hours, 95 °C.
Door locked. Key handed to the director.

Faults: none.

"None" has been written so many times on the same spot that the pen has gone through the paper.

Start-up for the freight lift: three hall switches OFF, then both steam valves OPEN together.`,
`31. prosince 1968, noční
Mistr: J. Kolář

Sušárna 3 spuštěna 21:15 na příkaz ředitele. Program: 7 hodin, 95 °C.
Dveře zamčeny. Klíč předán řediteli.

Závady: žádné.

„Žádné" je napsáno tolikrát na totéž místo, že pero prošlo papírem.

Spuštění nákladního výtahu: tři vypínače haly VYPNOUT, pak oba parní ventily OTEVŘÍT současně.`] },
  director: { s: 'form', t: ['Director to District', 'Ředitel okresu'], b: [
`Strictly confidential
2 January 1969

Comrade major,

the door of dryer 3 was opened on the first at noon. I will not describe it. We closed it again.

I propose the version we discussed. The mother is being looked after. The foreman is unsteady but he will sign if he is given a post elsewhere. I suggest the Energy Works. They need a night dispatcher. He does not sleep anyway.

The production plan was fulfilled.

Hradil

Pencilled in the margin: "panel: 3 - 1 - 4 - 2"`,
`Přísně důvěrné
2. ledna 1969

Soudruhu majore,

dveře sušárny 3 byly otevřeny prvního v poledne. Popisovat to nebudu. Zase jsme je zavřeli.

Navrhuji verzi, o které jsme mluvili. O matku je postaráno. Mistr je rozklížený, ale podepíše, když dostane místo jinde. Navrhuji Energetické závody. Hledají nočního dispečera. Stejně nespí.

Plán výroby byl splněn.

Hradil

Tužkou na okraji: „panel: 3 - 1 - 4 - 2"`] },
  panel: { s: 'print', t: ['Shift signal board', 'Signalizace směn'], b: [
`Four lamps, four halls. The key cabinet is wired to the board.

A brass plate: "Order according to the director's instruction of 2 January."`,
`Čtyři kontrolky, čtyři haly. Skříňka na klíče je připojená k panelu.

Mosazný štítek: „Pořadí dle pokynu ředitele z 2. ledna."`] },
  crew75: { s: 'note', t: ['Notebook of a lineman, 1975', 'Zápisník montéra, 1975'], b: [
`31. 12. 1975
Dispatch says the village is dark but the meter is turning. We came to look.

Jirka went down first. I can hear him in the next tunnel. He says it's fine. He says come here. He says it in the same voice each time.

Jirka stammers. This one doesn't.`,
`31. 12. 1975
Dispečink říká, že ves je po tmě, ale elektroměr se točí. Jeli jsme se podívat.

Jirka šel dolů první. Slyším ho ve vedlejší chodbě. Říká, že dobrý. Říká, pojď sem. Pokaždé stejně.

Jirka koktá. Tenhle ne.`] },
  crew76: { s: 'form', t: ['Work Order 1187/76', 'Příkaz k práci 1187/76'], b: [
`31 December 1976
Place: HLUCHOV, TS 04
Fault: village without power since 16:10
Note: the feeder meter still turns. Find out what.
Issued by: J. Kolář

On the back, in ballpoint:
"There is no such order in the book. I rang the works from the pub. The day dispatcher says the Hluchov line was struck off in 1970. There is no village on the plan. Who sent us?"`,
`31. prosince 1976
Místo: HLUCHOV, TS 04
Závada: obec bez proudu od 16:10
Pozn.: elektroměr na přívodu se točí. Zjistěte co.
Vystavil: J. Kolář

Na rubu propiskou:
„Takový příkaz v knize není. Volal jsem z hospody na závod. Denní dispečer říká, že linku Hluchov odepsali v sedmdesátém. V plánu žádná obec není. Kdo nás sem poslal?"`] },
  crew77: { s: 'note', t: ['Last page, 1977', 'Poslední strana, 1977'], b: [
`Got the wheel off the pressure door so she can't be let out. Then I understood it's the other way round.

She doesn't want out. She wants somebody to open it and LOOK.

I couldn't. I heard the knocking and I sat here and put my hands over my ears like all the rest of them.

If you're better than me, the wheel is under my coat.`,
`Sundal jsem kolo z tlakových dveří, aby se nedostala ven. Pak mi došlo, že je to obráceně.

Ona nechce ven. Chce, aby někdo otevřel a PODÍVAL SE.

Já nemohl. Slyšel jsem klepání, seděl tady a zacpal si uši jako všichni ostatní.

Jestli jsi lepší než já, kolo mám pod kabátem.`] },
  cert: { s: 'form', t: ['Birth certificate', 'Rodný list'], b: [
`In a school satchel, wrapped in oilcloth so the damp would not get to it:

CZECHOSLOVAK SOCIALIST REPUBLIC
BIRTH CERTIFICATE

Name:      Anežka VRÁNOVÁ
Born:      3 March 1959
Residence: Hluchov No. 17
Mother:    Marie Vránová
Father:    Josef Vrána

She had taken it with her. If they were going to arrest somebody, she wanted them to have the name right.`,
`Ve školní brašně, zabalený ve voskovaném plátně, aby na něj nemohlo vlhko:

ČESKOSLOVENSKÁ SOCIALISTICKÁ REPUBLIKA
RODNÝ LIST

Jméno:    Anežka VRÁNOVÁ
Narozena: 3. března 1959
Bydliště: Hluchov č. p. 17
Matka:    Marie Vránová
Otec:     Josef Vrána

Vzala si ho s sebou. Kdyby měli někoho zatknout, chtěla, aby aspoň měli správně jméno.`] },
  dryer: { s: 'note', t: ['Dryer 3', 'Sušárna 3'], b: [
`A room of slatted racks. A pair of small boots, set neatly side by side the way you leave them at someone's door.

Two hundred leaflets, folded in three. She finished folding them.

On the inside of the door, at the height of your chest, the paint is worn away in one round patch the size of a child's fist.

There is nobody here. There has not been anybody here for ten years. That is all there is to see, and nobody came to see it.`,
`Místnost s laťovými rošty. Malé boty, úhledně vedle sebe, jak se nechávají u cizích dveří.

Dvě stě letáků přeložených natřikrát. Doskládala je.

Na vnitřní straně dveří, ve výšce tvého hrudníku, je barva sedřená v jednom kulatém místě velkém jako dětská pěst.

Nikdo tu není. Deset let tu nikdo nebyl. Víc tu k vidění není, a nikdo se podívat nepřišel.`] },
  locker41: { s: 'note', t: ['Locker 41', 'Skříňka 41'], b: [
`To the crew,

if you are reading this then you opened the door, which is more than I did.

I held the key in my hand. I heard her. I said to the director, "There is someone in there," and he looked at me and said, "Is there?"

And I said no.

One word. Every New Year's Eve I send someone to do what I should have done in one minute. I tell myself it is a repair.

The key to the broadcasting room is here. The amplifier still works. It needs a name. It needs the whole of it, out loud, so the whole village has to hear.

Jan Kolář`,
`Četě,

jestli tohle čteš, otevřel jsi ty dveře, a to je víc než já.

Klíč jsem držel v ruce. Slyšel jsem ji. Řekl jsem řediteli: „Někdo tam je," a on se na mě podíval a řekl: „Je?"

A já řekl, že ne.

Jedno slovo. Každého Silvestra někoho pošlu, aby udělal, co jsem měl za minutu udělat sám. Namlouvám si, že je to oprava.

Klíč od ústředny je tady. Zesilovač pořád funguje. Potřebuje jméno. Celé a nahlas, aby ho musela slyšet celá ves.

Jan Kolář`] },
  offer: { s: 'form', t: ['A form, already typed', 'Předepsaný formulář'], b: [
`I, the undersigned, declare:

In the night of 31 December 1978 I was in Hluchov on a routine repair. I saw nobody. I heard no knocking.

Signature: ....................

The ink is fresh. Next to it lies a pen, and beside the pen the keys to your van.`,
`Já, níže podepsaný, prohlašuji:

V noci na 1. ledna 1979 jsem byl v Hluchově na běžné opravě. Nikoho jsem neviděl. Žádné klepání jsem neslyšel.

Podpis: ....................

Inkoust je čerstvý. Vedle leží pero a vedle pera klíčky od vaší dodávky.`] },
};
// twelve leaflets, folded in three: collectible, one sentence each
export const LEAFLETS = [
  ['"They have tanks. We have the names of streets, and tonight we took the signs down."', '„Oni mají tanky. My máme názvy ulic, a dnes v noci jsme sundali cedule."'],
  ['"Do not be afraid. If you are afraid, be afraid together."', '„Nebojte se. A když se bojíte, bojte se společně."'],
  ['"A lie needs forty-one signatures. The truth needs one."', '„Lež potřebuje čtyřicet jedna podpisů. Pravdě stačí jeden."'],
  ['"Write down what you saw today. Date it. Hide it well."', '„Napište si, co jste dnes viděli. Připište datum. Dobře to schovejte."'],
  ['"Folded by A.V., age nine and three quarters."', '„Skládala A. V., devět a tři čtvrtě roku."'],
  ['"Whoever is silent, agrees. Whoever agrees, signs. Whoever signs, forgets."', '„Kdo mlčí, souhlasí. Kdo souhlasí, podepíše. Kdo podepíše, zapomene."'],
  ['"They will say it was not so bad. Ask them who is missing."', '„Budou říkat, že to nebylo tak zlé. Zeptejte se jich, kdo chybí."'],
  ['"Winter is not an argument."', '„Zima není argument."'],
  ['"Lend this to a neighbour. If you have no such neighbour, be one."', '„Půjčte to sousedovi. Pokud takového nemáte, buďte jím."'],
  ['"Mum says a stove is a promise."', '„Máma říká, že kamna jsou slib."'],
  ['"If somebody knocks, open."', '„Když někdo klepe, otevřete."'],
  ['"There are two hundred of these. I counted."', '„Je jich dvě stě. Počítala jsem to."'],
];

const K = 'KOLÁŘ';
export const TALK = {
  intro: [[K, 'Dispatch to crew. Do you hear me? ... Good. You are the only car I could get up there.', 'Tady dispečink. Haló, slyšíte mě? ... Dobře. Jste jediný vůz, který jsem tam dostal.'], [K, 'It has dropped twenty-five degrees since noon. Half the country is going dark. But Hluchov is... particular.', 'Od poledne spadlo o pětadvacet stupňů. Půlka republiky je po tmě. Ale Hluchov je... zvláštní.'], [K, 'The work order is on the crates by the van. Take the pliers from the back. And do not let that torch run down, it is a dynamo: you crank it.', 'Příkaz leží na bednách vedle dodávky. Vezměte si zezadu kombinačky. A nenechte zhasnout baterku, je na dynamo: musíte točit.']],
  chain: [[K, 'The road is chained? That is... from before. Cut it. I will answer for it.', 'Cesta je na řetěz? To je... ještě z dřívějška. Přestřihněte to. Já si to zodpovím.']],
  village: [[K, 'You will see the square. Left of the linden is the fire station. There is a stove. Light it, or the cold will do the work for anyone else who wants to.', 'Uvidíte náves. Vlevo od lípy je hasičárna, jsou tam kamna. Zatopte, nebo vás zima dostane dřív než cokoli jiného.'], [K, 'And... if somebody knocks, do not go to look. Pipes. Old pipes.', 'A... kdyby někdo klepal, nechoďte se dívat. To jsou trubky. Staré trubky.']],
  power: [[K, 'I see you on the board. Lights in Hluchov. After... well. After a long time.', 'Vidím vás na panelu. V Hluchově se svítí. Po... no. Po dlouhé době.'], [K, 'It is New Year\'s Eve, they will all be at the pub. Go in, tell the chairman to sign your sheet, and you can go home.', 'Je Silvestr, budou všichni v hospodě. Zajděte tam, ať vám předseda podepíše výkaz, a můžete domů.']],
  pubEmpty: [[K, 'Nobody? Forty-one places and nobody. ... How many places did you say?', 'Nikdo? Čtyřicet jedna míst a nikdo. ... Kolik míst jste říkali?'], [K, 'Look for the chairman. His key opens the committee building, there is a telephone line out. Mine is only a radio.', 'Najděte předsedu. Jeho klíč je od národního výboru, tam je linka ven. Já mám jen vysílačku.']],
  phone1: [['TELEFON', '...', '...'], ['TELEFON', '(three knocks, close to the receiver)', '(tři zaklepání, těsně u sluchátka)'], [K, 'Who was that? Who rang you? That exchange was taken out in seventy.', 'Kdo to byl? Kdo vám volal? Tu ústřednu zrušili v sedmdesátém.'], [K, 'Go to the committee. Go now, please.', 'Jděte na výbor. Hned, prosím vás.']],
  safe: [[K, 'You opened the safe. Then you have read it. ... I would rather you had not read the last line.', 'Otevřeli jste trezor. Takže jste to četli. ... Byl bych radši, kdybyste nečetli poslední řádek.'], [K, 'Hush. Listen. Do you hear a wheel? Stay where you are as long as you hear it.', 'Ticho. Poslouchejte. Slyšíte kolovrat? Dokud ho slyšíte, zůstaňte, kde jste.']],
  school: [[K, 'I had a boy in that school. He sat by the door. He never asked me anything either.', 'Měl jsem v té škole kluka. Seděl u dveří. Taky se mě nikdy na nic nezeptal.']],
  name1: [[K, 'You found... Do not say it on this frequency. Please. Not yet.', 'Našli jste... Neříkejte to na téhle frekvenci. Prosím. Ještě ne.'], [K, 'There was a projector in the second classroom. She took the pictures, the teacher. All of them.', 'V druhé třídě byla promítačka. Ona fotila, ta učitelka. Všechny.']],
  house: [[K, 'Seventeen. Up the lane, past the chapel. In there she does not spin. You will not hear her coming.', 'Sedmnáctka. Úvozem za kapličkou. Tam nepřede. Neuslyšíte ji přicházet.'], [K, 'How do I know. ... I have had a lot of nights to think about it.', 'Jak to vím. ... Měl jsem spoustu nocí na přemýšlení.']],
  wheel: [[K, 'It is turning, isn\'t it. I can hear it through your set.', 'Točí se, že. Slyším ho přes vaši vysílačku.'], [K, 'She will sit with it a while. Look behind the stove.', 'Chvíli u něj posedí. Podívejte se za kamna.']],
  mill: [[K, 'Linex runs by itself. No workers, no orders, no thread on the books. It has fulfilled the plan ten years running.', 'Linex jede sám. Bez lidí, bez objednávek, v účetnictví ani nit. Deset let plní plán.'], [K, 'The machines will cover your steps. When you switch them off, they will not.', 'Stroje přehluší vaše kroky. Až je vypnete, už ne.']],
  lift: [[K, 'That is the lift down to the dryers. I have never told a crew to go down there. They all went on their own.', 'To je výtah k sušárnám. Nikdy jsem žádnou četu dolů neposlal. Všichni šli sami.'], [K, 'Yes. There were others.', 'Ano. Byli i jiní.']],
  knock: [['?', '(three knocks from inside the door)', '(tři zaklepání zevnitř dveří)'], [K, 'I hear it. I always hear it. Pipes, I used to say. Air in the ducts.', 'Slyším to. Vždycky to slyším. Trubky, říkával jsem. Vzduch v kanálech.'], [K, 'Knock back. Nobody ever knocked back.', 'Zaklepejte zpátky. Nikdy nikdo nezaklepal zpátky.']],
  confess: [[K, 'What is in there?', 'Co tam je?'], [K, 'Boots. ... Yes. She would have taken her boots off. She was well brought up.', 'Botičky. ... Ano. Zula by se. Byla dobře vychovaná.'], [K, 'I locked it. The director gave the order and I turned the key and I heard her, and he asked me, is there someone, and I said no.', 'Zamkl jsem to já. Ředitel to nařídil a já otočil klíčem a slyšel ji, a on se zeptal, je tam někdo, a já řekl, že ne.'], [K, 'There is no work order. There never was. I type one every year.', 'Žádný příkaz není. Nikdy nebyl. Každý rok ho napíšu.'], [K, 'My locker, forty-one, by the culvert. Take the key. Then run, because now she knows that you know.', 'Moje skříňka, jedenačtyřicítka, u kanálu. Vezměte klíč. A pak utíkejte, protože teď ví, že to víte.']],
  marsh: [[K, 'That is the retting pond. They soaked the flax in it. Go from lantern to lantern. Do not run on the ice, and do not stand together.', 'To je močidlo. Máčel se v něm len. Jděte od lucerny k lucerně. Na ledě neběhejte a nestůjte u sebe.']],
  midnight: [[K, 'The village has gone dark again. She has pulled it all to the mill. Cut the Linex feeder at the transformer, by hand. Then the amplifier will have power.', 'Ves je zas po tmě. Stáhla všechno do fabriky. Odpojte v trafu přívod Linexu, ručně. Pak bude mít zesilovač proud.'], [K, 'They will be standing in the square. The forty. They looked away once. Do not you do it.', 'Budou stát na návsi. Těch čtyřicet. Jednou se podívali jinam. Vy to nedělejte.']],
  linexOff: [[K, 'It stopped. Ten years, and it stopped. ... Go to the broadcasting room. Quickly.', 'Zastavilo se to. Deset let, a zastavilo se to. ... Do ústředny. Rychle.']],
  amp: [[K, 'The valves need to warm up. Forty seconds. Watch the door. If you look at them they cannot come in.', 'Elektronky se musí nahřát. Čtyřicet vteřin. Hlídejte dveře. Když se na ně díváte, dovnitř nemůžou.']],
  major: [['TELEFON', 'Good evening. Your van has been pulled out of the snow. The engine is running.', 'Dobrý večer. Vaši dodávku vytáhli ze sněhu. Motor běží.'], ['TELEFON', 'There is a form on the desk. It is a very short form.', 'Na stole je formulář. Velmi krátký formulář.'], ['TELEFON', 'Or you may read out a name that is in no register, to a village that is on no map. As you wish. It is your new year.', 'Nebo můžete přečíst jméno, které není v žádné evidenci, vesnici, která není na žádné mapě. Jak chcete. Je to váš nový rok.']],
  crews: [[K, 'You found their notebooks. Jirka. The one who rang the works. The one who covered his ears. ... I typed those orders. I never asked what became of them.', 'Našli jste jejich zápisníky. Jirku. Toho, co volal na závod. Toho, co si zacpal uši. ... Ty příkazy jsem psal já. Nikdy jsem se nezeptal, co s nimi bylo.'], [K, 'There is one signature she has not crossed out. Put your radio to the microphone. ... Let me say it myself.', 'Jeden podpis ještě neproškrtla. Přiložte vysílačku k mikrofonu. ... Ať to řeknu sám.']],
  wrong: [['?', '(the loudspeakers howl; that is not her)', '(amplióny zavyjí; to není ona)']],
};

// ordered objectives; first one whose flag is unset is current
export const GOALS = [
  { c: 1, f: 'orderRead', z: 'road', t: ['Read the work order. It is on the crates beside the van.', 'Přečti si příkaz k práci. Leží na bednách vedle dodávky.'] },
  { c: 1, f: 'i:pliers', z: 'road', t: ['Take the pliers from the red toolbox behind the van.', 'Vezmi kombinačky z červené bedýnky za dodávkou.'] },
  { c: 1, f: 'chainCut', z: 'road', t: ['Walk down the road along the power poles. At the far end cut the chain across it with the pliers.', 'Jdi po silnici podél sloupů. Na konci přestřihni kombinačkami řetěz přes cestu.'] },
  { c: 1, f: 'stove:fire', z: 'fire', t: ['Get warm in the fire station (HASIČSKÁ ZBROJNICE, red gate, on the left of the square). Take coal and matches from the store (SKLAD) and light the stove in the next room.', 'Zahřej se v hasičské zbrojnici (červená vrata, na návsi vlevo). Ve skladu vezmi uhlí a zápalky a zatop v kamnech ve vedlejší místnosti.'] },
  { c: 1, f: 'i:kTrafo', z: 'fire', t: ['Take the TRAFO key from the key board on the wall, in the fire station room with the stove.', 'Vezmi klíč TRAFO z věšáku na zdi, v hasičárně v místnosti s kamny.'] },
  { c: 1, f: 'fusesIn', z: 'trafo', t: ['Find 3 fuses: in the fire station store (SKLAD), in the phone box on the square, and inside the transformer station TS 04 behind the pub. Then fit them there in the box marked POJISTKY.', 'Najdi 3 pojistky: ve skladu hasičárny, v telefonní budce na návsi a uvnitř trafostanice TS 04 za hospodou. Tam je pak osaď do skříňky POJISTKY.'] },
  { c: 1, f: 'power', z: 'trafo', t: ['Switch on the four lines in the transformer station. The right order is on the notice on its wall.', 'Zapni v trafostanici čtyři linky. Správné pořadí je na papíru na zdi.'] },
  { c: 2, f: 'pubIn', z: 'pub', t: ['Go to the pub U Lípy, on the right side of the square. Everyone should be there.', 'Jdi do hospody U Lípy na pravé straně návsi. Měli by tam být všichni.'] },
  { c: 2, f: 'doc:guests', z: 'pub', t: ['The pub is empty. Read the guest list on the bar.', 'Hospoda je prázdná. Přečti si seznam hostů na výčepním pultu.'] },
  { c: 2, f: 'i:kCellar', z: 'pub', t: ['Find the cellar key: search the chairman\'s coat in the pub cloakroom (ŠATNA).', 'Najdi klíč od sklepa: prohledej předsedův kabát v šatně hospody.'] },
  { c: 2, f: 'i:kMnv', z: 'cellar', t: ['Go down to the cellar (SKLEP, end of the corridor by the kitchen). In the back room stands the chairman, wound in thread. Take the key from his fingers.', 'Jdi do sklepa (dveře SKLEP na konci chodby u kuchyně). V zadní místnosti stojí předseda omotaný nití. Vezmi mu z prstů klíč.'] },
  { c: 2, f: 'phone1', z: 'pub', t: ['Get back up to the pub and answer the telephone ringing in the corridor by the cellar door.', 'Vrať se nahoru do hospody a zvedni telefon, který zvoní v chodbě u sklepa.'] },
  { c: 3, f: 'mnvIn', z: 'mnv', t: ['Open the committee building (MNV, with the two flags, west side of the square) with the chairman\'s key.', 'Odemkni předsedovým klíčem MNV. Je to budova se dvěma vlajkami na západní straně návsi.'] },
  { c: 3, f: 'safe', z: 'mnv', t: ['Open the safe in the chairman\'s office (PŘEDSEDA). The code is a day and a month: read the memo on the secretary\'s desk and the minutes in the meeting hall (ZASEDACÍ SÍŇ).', 'Otevři trezor v kanceláři předsedy. Kód je den a měsíc: přečti sdělení na stole tajemnice a zápis v zasedací síni.'] },
  { c: 3, f: 'mnvOut', z: 'mnv', t: ['The front door is sewn shut. Take the scissors by the sewing machine in the secretary\'s office (TAJEMNICE) and cut the threads. Hide from her on the way.', 'Hlavní dveře jsou zašité. Vezmi nůžky u šicího stroje v kanceláři tajemnice a přestřihni nitě. Cestou se před ní schovávej.'] },
  { c: 4, f: 'schoolIn', z: 'school', t: ['Go to the school (ŠKOLA), north-west of the square. The key was in the safe.', 'Jdi do školy na severozápad od návsi. Klíč máš z trezoru.'] },
  { c: 4, f: 'doc:hook', z: 'school', t: ['In the school cloakroom (ŠATNA) look at the last hook, the one without a name.', 'Ve školní šatně si prohlédni poslední háček, ten beze jména.'] },
  { c: 4, f: 'cubby', z: 'school', t: ['Open the cabinet in the staff room (KABINET) with three animals. Read the seating plan in the 4th classroom: who sat in front of the empty place, who behind it, and who is missing. The animals are over the hooks in the cloakroom.', 'Otevři skříň v kabinetu třemi zvířátky. Přečti zasedací pořádek ve 4. třídě: kdo seděl před prázdným místem, kdo za ním a kdo chybí. Zvířátka jsou nad háčky v šatně.'] },
  { c: 4, f: 'slides', z: 'school', t: ['Run the slide projector in the 4th classroom. It needs a new lamp: there is one on a crate in the gym store (NÁŘAĎOVNA).', 'Spusť promítačku ve 4. třídě. Chybí jí žárovka: leží na bedně v nářaďovně za tělocvičnou.'] },
  { c: 5, f: 'seal', z: 'village', t: ['Go to house No. 17, up the lane past the chapel, and break the red seal on its door.', 'Jdi k domu č. p. 17, úvozem za kapličkou, a strhni ze dveří rudou pečeť.'] },
  { c: 5, f: 'stove:house', z: 'house', t: ['Light the kitchen stove in No. 17. Coal is in the shed (KŮLNA) at the end of the hall. The warmth will free the frozen bedroom door.', 'Zatop v kuchyni domu č. p. 17. Uhlí je v kůlně na konci chodby. Teplo uvolní přimrzlé dveře do ložnice.'] },
  { c: 5, f: 'wheelDone', z: 'house', t: ['Mend the spinning wheel in the kitchen. Find three parts: the drive band on the parlour table, the treadle on the bed in the bedroom, the flyer on the bed in the small room.', 'Oprav kolovrat v kuchyni. Najdi tři díly: šňůru na stole ve světnici, šlapku na posteli v ložnici a křídlo na posteli v pokojíku.'] },
  { c: 5, f: 'i:pass', z: 'house', t: ['A brick has come loose behind the kitchen stove. Reach into the gap.', 'Za kamny v kuchyni se uvolnila cihla. Sáhni do škvíry.'] },
  { c: 6, f: 'punch', z: 'mill', t: ['Go to the mill (LINEX) at the north end of the village. Punch Marie\'s card in the time clock by the turnstile, just inside.', 'Jdi do fabriky LINEX na severním konci vsi. Hned za vchodem si u turniketu píchni Mariinou kartou.'] },
  { c: 6, f: 'switches', z: 'mill', t: ['Switch off three rows of machines in the spinning hall. The switches ŘADA 1, 2 and 3 are by the far wall, on the right wall and on the left wall.', 'Vypni v přádelně tři řady strojů. Vypínače ŘADA 1, 2 a 3 jsou u protější, pravé a levé stěny.'] },
  { c: 6, f: 'i:kDryer', z: 'offices', t: ['Get the dryer key. Take the stairs (SCHODIŠTĚ) in the corner of the hall to the offices. In the director\'s room (ŘEDITEL) press the four buttons in the order noted on the letter on his desk.', 'Získej klíč od sušárny. Jdi schodištěm v rohu haly do kanceláří. U ředitele zmáčkni čtyři tlačítka v pořadí, které je připsané na dopisu na jeho stole.'] },
  { c: 6, f: 'steam', z: 'mill', t: ['Open both steam valves (PÁRA 1 and 2) in the dye house (BARVÍRNA) behind the hall. They are at opposite ends and the second must be opened before the pressure falls.', 'Otevři v barvírně za halou oba ventily PÁRA 1 a 2. Jsou na opačných koncích a druhý musíš stihnout, než klesne tlak.'] },
  { c: 6, f: 'liftDown', z: 'mill', t: ['Take the freight lift (NÁKLADNÍ VÝTAH) behind the hall down to the dryers. It will not come back up, so finish what you want up here first.', 'Sjeď nákladním výtahem za halou dolů k sušárnám. Nahoru už nepojede, tak si tu nejdřív doděl, co chceš.'] },
  { c: 7, f: 'i:liftfuse', z: 'dryers', t: ['Three dead linemen lie in the tunnels. Search their bodies: one has a fuse in his breast pocket, another a handwheel under his coat. Read their papers too.', 'V chodbách leží tři mrtví montéři. Prohledej jejich těla: jeden má v náprsní kapse pojistku, druhý pod kabátem ruční kolo. Přečti si i jejich zápisky.'] },
  { c: 7, f: 'i:handwheel', z: 'dryers', t: ['Find the handwheel for the door of dryer 3. It is under the coat of the dead lineman in the room nearest the lift.', 'Najdi ruční kolo ke dveřím sušárny 3. Má ho pod kabátem mrtvý montér v místnosti nejblíž výtahu.'] },
  { c: 7, f: 'knocked', z: 'dryers', t: ['Go to dryer 3 (SUŠÁRNA 3). Fit the fuse in the box beside the door so the light comes on, then knock back three times.', 'Jdi k sušárně 3. Osaď pojistku do skříňky vedle dveří, ať se rozsvítí, a pak třikrát zaklepej zpátky.'] },
  { c: 7, f: 'dryerOpen', z: 'dryers', t: ['Open the door of dryer 3 with the handwheel (hold the key).', 'Otevři ručním kolem dveře sušárny 3 (drž klávesu).'] },
  { c: 7, f: 'doc:cert', z: 'dryers', t: ['Go into dryer 3. Look at what lies there and then open the red satchel.', 'Vejdi do sušárny 3. Podívej se, co tam leží, a pak otevři červenou brašnu.'] },
  { c: 7, f: 'i:kRadio', z: 'dryers', t: ['Run to the door KANÁL at the far right end of the tunnels. Behind it, take the key to the broadcasting room from locker 41.', 'Utíkej ke dveřím KANÁL na pravém konci chodeb. Za nimi vezmi ze skříňky 41 klíč od rozhlasové ústředny.'] },
  { c: 7, f: 'marshIn', z: 'dryers', t: ['Get out: crawl into the culvert KANÁL Č. 3. It is in the same room as locker 41.', 'Uteč ven: vlez do KANÁLU Č. 3. Je ve stejné místnosti jako skříňka 41.'] },
  { c: 7, f: 'marshOut', z: 'marsh', t: ['You are out, on a frozen pond behind the mill. Walk across the ice from lantern to lantern, do not run. At the other end climb the steps up the dam to the village.', 'Jsi venku, na zamrzlém rybníku za fabrikou. Přejdi led od lucerny k lucerně a neběhej. Na druhém konci vylez po schodech na hráz do vsi.'] },
  { c: 8, f: 'linexOff', z: 'trafo', t: ['Go back to the transformer station TS 04 behind the pub. In the right-hand room pull out the red LINEX feeder (hold the key).', 'Vrať se do trafostanice TS 04 za hospodou. V místnosti vpravo vytrhni červený přívod LINEX (drž klávesu).'] },
  { c: 8, f: 'ampOn', z: 'mnv', t: ['Go to the committee building (MNV). Unlock the broadcasting room (ROZHLAS) at the right end of the corridor and start the amplifier.', 'Jdi na MNV. Odemkni rozhlasovou ústřednu na pravém konci chodby a zapni zesilovač.'], alt: [F => F.ampWarm, ['Stay alive in the broadcasting room for 40 seconds, until the amplifier warms up.', 'Vydrž 40 sekund v rozhlasové ústředně, než se zesilovač nahřeje.']] },
  { c: 8, f: 'ending', z: 'mnv', t: ['Decide. Speak into the microphone and say who was there: name, date of birth, house number. Or sign the form on the desk.', 'Rozhodni se. Řekni do mikrofonu, kdo tam byl: jméno, datum narození a číslo domu. Nebo podepiš formulář na stole.'], alt: [F => F.crewsKnown, ['Decide. Say her name, date of birth and house number into the microphone. Or sign the form. Or put the radio to the microphone and let Kolář say it himself.', 'Rozhodni se. Řekni do mikrofonu její jméno, datum narození a číslo domu. Nebo podepiš formulář. Nebo přilož k mikrofonu vysílačku, ať to řekne Kolář sám.']] },
];

// what the foreman says to the whole village, if somebody lets him
export const SPEECH = [
  ['This is Jan Kolář. Foreman, shift C.', 'Tady Jan Kolář. Mistr, směna C.'],
  ['On New Year\'s Eve of sixty-eight I locked dryer number three. There was a child inside. I heard her knocking.', 'Na Silvestra v osmašedesátém jsem zamkl sušárnu číslo tři. Uvnitř bylo dítě. Slyšel jsem ji klepat.'],
  ['They asked me if anyone was there. I said no. And then I signed it.', 'Zeptali se mě, jestli tam někdo je. Řekl jsem, že ne. A pak jsem to podepsal.'],
  ['Her name was Anežka Vránová. She was nine years old. There was someone there.', 'Jmenovala se Anežka Vránová. Bylo jí devět let. Byl tam někdo.'],
];
export const ENDINGS = {
  name: [
    ['It is midnight. All over the country people are standing by cold radiators with a glass in their hand, and the radio plays the anthem.', 'Je půlnoc. Po celé zemi stojí lidé u studených radiátorů se skleničkou v ruce a rozhlas hraje hymnu.'],
    ['In Hluchov the loudspeakers say a name instead.', 'V Hluchově řeknou amplióny místo toho jméno.'],
    ['Anežka Vránová. Born on the third of March 1959. House number seventeen.', 'Anežka Vránová. Narozena třetího března 1959. Číslo popisné sedmnáct.'],
    ['In the square forty figures turn round, one after another, and for the first time in ten years look in the right direction.', 'Na návsi se čtyřicet postav jedna po druhé otočí a poprvé po deseti letech se dívají správným směrem.'],
    ['Somebody stops spinning.', 'A někdo přestane příst.'],
    ['In the morning the plough finds you by the linden. The driver says there has never been a village here. You give him the name. You make him write it down.', 'Ráno vás u lípy najde pluh. Řidič tvrdí, že tu nikdy žádná ves nebyla. Řeknete mu to jméno. A počkáte, až si ho zapíše.'],
  ],
  nameSecret: [['You hand him twelve leaflets, folded in three. He reads one. He looks at the road for a while. Then he puts it inside his coat, on the left side.', 'Podáte mu dvanáct letáků přeložených natřikrát. Jeden si přečte. Chvíli se dívá na silnici. Pak si ho strčí pod kabát, na levou stranu.']],
  sign: [
    ['It is a very short form.', 'Je to velmi krátký formulář.'],
    ['The van is warm. The road has been ploughed. Nobody asks you anything, and you notice how pleasant that is.', 'V dodávce je teplo. Silnice je protažená. Nikdo se na nic neptá a ty si všimneš, jak je to příjemné.'],
    ['In January you are given a better job. In spring, a flat.', 'V lednu dostaneš lepší místo. Na jaře byt.'],
    ['Sometimes at night there is a noise in the pipes. Three short, and a pause.', 'Někdy v noci se ozve něco v trubkách. Třikrát krátce a pauza.'],
    ['Air in the ducts, you say, to nobody.', 'Vzduch v kanálech, řekneš do prázdna.'],
    ['31 December 1979. The phone rings. An old man needs a crew for Hluchov. Behind the stove, somebody begins to spin.', '31. prosince 1979. Zvoní telefon. Starý muž potřebuje četu do Hluchova. Za kamny začne někdo příst.'],
  ],
  voice: [
    ['It is midnight. The loudspeakers crackle, and an old man says his own name first.', 'Je půlnoc. V ampliónech zapraská a starý muž řekne nejdřív vlastní jméno.'],
    ['In the square forty mouths open and say it with him. They have known the words for ten years.', 'Na návsi se otevře čtyřicet úst a říkají to s ním. Ta slova znají deset let.'],
    ['The red thread reaches the last signature and stops. Then somebody, very carefully, begins to wind it back.', 'Červená nit dojde k poslednímu podpisu a zastaví se. Pak ji někdo velmi opatrně začne namotávat zpátky.'],
    ['Far away, a night dispatcher takes off his headphones. There is a car in the yard, and steps on the stairs. He puts on his good coat and unlocks the door for them.', 'Daleko odtud si noční dispečer sundá sluchátka. Na dvoře stojí auto a na schodech jsou slyšet kroky. Oblékne si sváteční kabát a odemkne jim.'],
    ['On the road out of the village stand three old vans, one behind the other. Somebody has brushed the snow off the windscreens.', 'Na silnici z vesnice stojí tři staré dodávky, jedna za druhou. Někdo jim ometl sníh z předních skel.'],
    ['A year later, on New Year\'s Eve, the phone does not ring. You stay up anyway. At midnight you knock on the pipe, three times. And somewhere in the building, somebody knocks back.', 'O rok později na Silvestra telefon nezazvoní. Stejně nejdeš spát. O půlnoci třikrát zaklepeš na trubku. A někde v domě někdo zaklepe zpátky.'],
  ],
};
TALK.stoveTip = [[K, 'Good, you have fire. There is a time clock by every stove in that village. Punch in. If something happens, that is where I will start looking for you.', 'Dobře, máte oheň. U každých kamen v té vsi visí píchačky. Píchněte si. Kdyby se něco stalo, tam vás začnu hledat.']];
TALK.keyTrafo = [[K, 'The transformer stands behind the pub, down the lane by the shop. You will need three fuses. There used to be one in the telephone box. Do not ask me why.', 'Trafo stojí za hospodou, uličkou kolem Jednoty. Budete potřebovat tři pojistky. Jedna bývala v telefonní budce. Neptejte se proč.']];
TALK.stoveHouse = [[K, 'Smoke from number seventeen. If anyone were alive to see it, they would shut their curtains.', 'Kouř ze sedmnáctky. Kdyby to měl kdo vidět, zatáhl by záclony.']];

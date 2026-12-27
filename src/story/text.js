// All narrative text: [English, Czech]. Set dressing (signs) is always Czech and lives in the zones.
export const CHAPTERS = [
  null,
  { time: '17:40', t: ['The Work Order', 'Příkaz k práci'] },
  { time: '18:30', t: ['Forty-One Places', 'Jedenačtyřicet míst'] },
  { time: '19:20', t: ['The Committee', 'Národní výbor'] },
  { time: '20:10', t: ['The Crow Hook', 'Háček s vránou'] },
  { time: '21:00', t: ['Number Seventeen', 'Číslo sedmnáct'] },
  { time: '21:50', t: ['Linex', 'Linex'] },
  { time: '22:50', t: ['The Drying Room', 'Sušárna'] },
  { time: '23:40', t: ['Midnight', 'Půlnoc'] },
];

export const ITEMS = {
  pliers: [['Lineman\'s pliers', 'Kombinačky'], ['Cuts chain, wire and lead seals.', 'Přeštípnou řetěz, drát i plombu.']],
  matches: [['Matches "Solo Sušice"', 'Zápalky Solo Sušice'], ['Half a box. Dry.', 'Půl krabičky, suché.']],
  kTrafo: [['Key: TRAFO', 'Klíč TRAFO'], ['Transformer station, behind the pub.', 'Trafostanice za hospodou.']],
  kCellar: [['Key: SKLEP', 'Klíč SKLEP'], ['From the chairman\'s coat.', 'Byl v předsedově kabátu.']],
  kMnv: [['Key: MNV', 'Klíč MNV'], ['The village committee. It was wound into a hand.', 'Od národního výboru. Předseda ho svíral v omotané ruce.']],
  kArchive: [['Key: ARCHIV', 'Klíč ARCHIV'], ['From the secretary\'s desk.', 'Byl na stole u tajemnice.']],
  kSchool: [['Key: ŠKOLA', 'Klíč ŠKOLA'], ['Kept in a safe. Who locks a school in a safe?', 'Byl v trezoru. Kdo schovává klíč od školy do trezoru?']],
  kStore: [['Key: NÁŘAĎOVNA', 'Klíč NÁŘAĎOVNA'], ['The gym store at the school. It was in the cabinet with her things.', 'Od nářaďovny za školní tělocvičnou. Byl ve skříni u jejích věcí.']],
  scissors: [['Tailor\'s shears', 'Krejčovské nůžky'], ['Cut the threads a door is sewn shut with.', 'Přestřihnou nitě, kterými jsou zašité dveře.']],
  bulb: [['Projector lamp', 'Žárovka do promítačky'], ['24 V / 150 W, Tesla Holešovice.', '24 V / 150 W, Tesla Holešovice.']],
  musicbox: [['Music box', 'Hrací skříňka'], ['Set it down playing. She will go to it.', 'Polož ho na zem a nech ho hrát. Půjde za ním.']],
  spindle: [['Bobbin', 'Cívka'], ['Part of a spinning wheel.', 'Díl kolovratu.']],
  band: [['Drive band', 'Hnací šňůra'], ['Waxed linen cord, still supple.', 'Voskovaná lněná šňůra, pořád ohebná.']],
  treadle: [['Treadle', 'Šlapka'], ['Worn hollow by one small foot beside a larger one.', 'Prošlapaná dvěma nohama, velkou a vedle ní malou.']],
  pass: [['Marie\'s mill card', 'Mariina píchačka do fabriky'], ['Lets you through the turnstile of the LINEX mill. Clock no. 217.', 'Pustí tě turniketem do fabriky LINEX. Osobní číslo 217.']],
  kDryer: [['Key: SUŠÁRNA', 'Klíč SUŠÁRNA'], ['Heavy. It goes into the panel of the freight lift.', 'Těžký klíč, patří do panelu nákladního výtahu.']],
  handwheel: [['Handwheel', 'Ruční kolo'], ['Fits the door of dryer 3.', 'Patří na dveře sušárny 3.']],
  liftfuse: [['Fuse', 'Pojistka'], ['From the box beside dryer 3. Without it the electric bolt will not let the door open. A dead lineman had it in his pocket.', 'Ze skříňky u sušárny 3. Bez ní elektrická závora dveře nepustí. Měl ji v kapse mrtvý montér.']],
  kRadio: [['Key: ROZHLAS', 'Klíč ROZHLAS'], ['The broadcasting room at the MNV.', 'Od rozhlasové ústředny na MNV, na pravém konci chodby.']],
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
Úkol:    obnovit dodávku, ohlásit vysílačkou

Poznámka dispečera:
V obci se nesvítí, ale elektroměr na přívodu se točí dál. Něco tam odebírá proud. Zjistěte, co to je.

Vystavil: J. Kolář, dispečink

(Datum je napsané přes jiné, starší.)`] },
  oldvan: { s: 'note', t: ['Frozen van', 'Zamrzlá dodávka'], b: [
`A Škoda 1203 under a metre of snow. Same yellow as yours. Same lettering on the side.

Through the glass: a thermos, two pairs of gloves, a work order on the dashboard. You can read only the last line.

"Issued by: J. Kolář, dispatch."

The tax sticker on the windscreen is from 1977.`,
`Škoda 1203 pod metrem sněhu. Stejně žlutá jako ta vaše, na boku stejný nápis.

Za sklem je vidět termoska, dva páry rukavic a na palubní desce příkaz k práci. Přečíst se dá jen poslední řádek:

„Vystavil: J. Kolář, dispečink."

Nálepka na předním skle je z roku 1977.`] },
  procedure: { s: 'print', t: ['Switching procedure TS 04', 'Postup zapnutí TS 04'], b: [
`After an outage switch on all five lines, one by one. Rules for the order:

-  SCHOOL (Škola) is followed at once by the SHOP (Jednota).
-  Exactly two lines go between STREET LIGHTING (Osvětlení) and the PUB (Hostinec).
-  The COMMITTEE (MNV) must wait until the PUB is on.
-  The PUB is never first.

The main breaker tests the order only after the fifth line. If it is wrong, it trips and you start again.

LINEX has its own feeder. It is never switched off from here.

Added in pencil:
"It is never switched off. I have tried."`,
`Po výpadku zapněte postupně všech pět linek. Pravidla pro pořadí:

-  Hned po ŠKOLE se zapíná JEDNOTA.
-  Mezi OSVĚTLENÍM a HOSTINCEM se zapínají právě dvě linky.
-  MNV musí počkat, až poběží HOSTINEC.
-  HOSTINEC se nikdy nezapíná jako první.

Hlavní jistič prověří pořadí až po páté lince. Když je chybné, vypadne a začíná se znovu.

LINEX má vlastní přívod. Ten se odtud nevypíná.

Připsáno tužkou:
„Vypnout nejde. Zkoušel jsem to."`] },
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
Hostinec U Lípy, začátek v 18:00

Stůl 1: předseda Hradil s manželkou, MUDr. Pokorný, tajemnice Nováková
Stůl 2: Linex, směny A a B
Stůl 3: Linex, směna C, učitelka Malá
Stůl 4: JZD

Celkem 41 osob.

Dole jiným písmem:
„Připravte ještě jedno místo. Dětské, u kamen.
Ona přijde, i když jí neprostřeme."`] },
  barnote: { s: 'note', t: ['Under the tap', 'Pod pípou'], b: [
`Vašek,

I'm in the kitchen, so you'll have to fetch the slivovice yourself. It's down in the cellar, behind the barrels. The chairman has the key, left pocket of his coat. The coat is in the cloakroom, just take it, he won't notice.

And don't be frightened down there. In the corner there are three bundles of flax. Wound up like that, in the dark they look like people. I stood them there myself this morning.

Three, Vašek. If you count more than three, leave the slivovice and come back up.

                         Jarmila`,
`Vašku,

mám práci v kuchyni, pro slivovici si musíš dojít sám. Je ve sklepě za sudy. Klíč má předseda v levé kapse kabátu. Kabát visí v šatně, klidně si ho vezmi, on si ničeho nevšimne.

A nelekni se tam. V rohu stojí tři snopy lnu. Jsou omotané a potmě vypadají jako lidi. Ráno jsem je tam postavila sama.

Tři, Vašku. Kdybys jich napočítal víc, slivovici nech být a vrať se nahoru.

                         Jarmila`] },
  witness: { s: 'note', t: ['Wound figure', 'Omotaná postava'], b: [
`Flax, wound tight, layer on layer, by someone patient. Under it there is a coat. Under the coat something that was a person.

There is no face. Where the face was turned, it was turned away.

It does not move while you look at it.`,
`Někdo ho trpělivě omotal lnem, vrstvu po vrstvě, hodně natěsno. Pod lnem je kabát. A pod kabátem něco, co bývalo člověkem.

Obličej není vidět. I pod tím lnem je poznat, že má hlavu odvrácenou.

Dokud se na něj díváš, nepohne se.`] },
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
změnil jsem kombinaci trezoru. Zapisovat ji nebudu. Je to datum, kdy se celá vesnice výjimečně na něčem shodla. Den a měsíc.

Zápis z té schůze jste psala vy, takže si vzpomenete.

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
Bod 2. Nikdo ji neviděl odcházet.
Bod 3. Nikdo nic neslyšel.
Bod 4. Všichni přítomní to potvrdí podpisem.

Diskuse: žádná.
Hlasování: pro 41, proti 0, zdržel se 0.

Zapsala: Nováková`] },
  statement: { s: 'form', t: ['The Statement', 'Prohlášení'], b: [
`We, the undersigned citizens of Hluchov, declare:

In the night of 31 December 1968 we heard no knocking.

[ forty-one signatures ]

The last one is small and slanted, squeezed in at the edge as if its owner hoped it would not fit:
J. Kolář, foreman, shift C.

Someone has drawn a line of red thread through the names of those already collected. Forty names are crossed. One is not.`,
`My, níže podepsaní občané Hluchova, prohlašujeme,

že jsme v noci na 1. ledna 1969 neslyšeli žádné klepání.

[ čtyřicet jedna podpisů ]

Poslední podpis je drobný a šikmý, namačkaný až na kraji, jako by pisatel doufal, že už se tam nevejde:
J. Kolář, mistr, směna C.

Papírem je protažená červená nit. Přeškrtává jména těch, pro které už si přišla. Přeškrtnutých je čtyřicet. Jedno ještě ne.`] },
  rule: { s: 'note', t: ['Secretary\'s notebook', 'Zápisník tajemnice'], b: [
`What I have learned about her. For whoever comes next.

She spins. You hear the wheel. While you hear it, she is sitting.

When the wheel STOPS, she has got up. Put out your light. Get in a wardrobe, a locker, anything with a door. Do not run unless she has already seen you.

She does not see well. She hears everything. That is the joke of it, in a village called Hluchov. (hluchý: deaf)

She will not come near a burning stove. The mother's stove was out that night.`,
`Co už o ní vím. Pro toho, kdo přijde po mně.

Přede. Dokud slyšíš kolovrat, sedí na místě.

Když kolovrat ZTICHNE, vstala a jde. Zhasni a schovej se do skříně, do šatní skříňky, kamkoli, kde jdou zavřít dveře. A dokud tě neviděla, neutíkej.

Vidí špatně, ale slyší úplně všechno. A to zrovna ve vsi, která se jmenuje Hluchov.

K zapáleným kamnům se nepřiblíží. Tu noc měla její máma v kamnech vyhaslo.`] },
  register: { s: 'form', t: ['House register, No. 17', 'Domovní evidence, č. p. 17'], b: [
`No. 17, VRÁNA

Josef Vrána, weaver. Died 1966, Linex, accident at work.
Marie Vránová, spinner, clock no. 217.

The third line has been cut out with a razor. Very neatly. The blade went through to the next page, and the next. Someone pressed hard.

Children: [        ]`,
`Č. p. 17, VRÁNOVI

Josef Vrána, tkadlec. Zemřel 1966, Linex, pracovní úraz.
Marie Vránová, přadlena, osobní číslo 217.

Třetí řádek někdo pečlivě vyřízl žiletkou. Tlačil tak silně, že prořízl i další dvě stránky.

Děti: [        ]`] },
  hook: { s: 'note', t: ['The last hook', 'Poslední háček'], b: [
`Every child has an animal over the hook, so the ones who cannot read yet can find their coat.

Hedgehog. Fox. Cat. Fish. Hare.

The last name has been sanded down to bare wood. Whoever did it left the picture.

A crow. In Czech, vrána.`,
`Každé dítě má nad háčkem obrázek zvířete, aby svůj kabát našly i ty, které ještě neumějí číst.

Ježek. Liška. Kočka. Ryba. Zajíc.

U posledního háčku někdo jméno obrousil až na dřevo. Obrázek ale nechal.

Je na něm vrána.`] },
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
Třídní učitelka: Malá

Řada u okna, odpředu:
    Petr,  [ prázdné místo ],  Lída
Řada u dveří, odpředu:
    Honza,  Zdena

Poznámka pro mě:
Skříň v kabinetu se otvírá podle zvířátek dětí KOLEM prázdného místa: nejdřív to, které sedělo před ní, potom to za ní a nakonec ona sama.

Vyhodit její věci nedokážu. Dokážu je jen zamknout.`] },
  drawing: { s: 'paper', t: ['Confiscated drawing', 'Zabavená kresba'], b: [
`A child's drawing in coloured pencil. A house, a stove, a woman at a spinning wheel. The stove is out. Behind it, drawn very lightly, as if to be polite, a thin grey lady with chicken feet.

On the back:
"Our kikimora. Mum says she looks after the house as long as we talk to her. Tanks came in August so I told her about it."

Signed in proud, joined-up letters:

        Anežka

In red ink: "Unsuitable theme. Parents to be informed."`,
`Dětský obrázek pastelkami. Dům, kamna a paní u kolovratu. V kamnech se netopí a za nimi je slabounce, skoro omluvně, nakreslená hubená šedivá paní se slepičíma nohama.

Na druhé straně:
„To je naše kikimora. Maminka říká, že hlídá dům, dokud si s ní povídáme. V srpnu přijely tanky, tak jsem jí o tom řekla."

Podepsáno pečlivým školním písmem:

        Anežka

Červeně: „Nevhodné téma. Informovat rodiče."`] },
  slide: { s: 'print', t: ['Slide 4 of 4', 'Diapozitiv 4 ze 4'], b: [
`The first three slides are tractors.

The fourth: a doorway with an enamel number, 17. A woman with her hand on a girl's shoulder. The girl has moved during the exposure and has no face, only a pale smear, laughing.

On the frame in ink: "House 17, up the lane past the chapel. Autumn 1968."

Behind them in the dark of the hall there is a third figure. Nobody wrote anything about that.`,
`Na prvních třech diapozitivech jsou traktory.

Na čtvrtém jsou domovní dveře se smaltovaným číslem 17. Žena drží ruku na rameni malé holky. Ta se při focení pohnula, takže místo obličeje má jen světlou šmouhu. Je ale poznat, že se směje.

Na rámečku je inkoustem napsáno: „Č. p. 17, úvozem za kapličkou. Podzim 1968."

Za nimi, ve tmě v chodbě, stojí ještě někdo třetí. O tom na rámečku nic není.`] },
  teacher: { s: 'note', t: ['Letter never sent', 'Neodeslaný dopis'], b: [
`Dear Marie,

I marked her absent on the seventh of January. I had to mark something. Then a gentleman came and explained that one cannot be absent from a class one was never in, and he helped me with the register.

The children do not ask. That is what frightens me. They are nine years old and they already know not to ask.

Malá`,
`Milá Marie,

sedmého ledna jsem jí do třídnice zapsala, že chybí. Něco jsem napsat musela. Pak přišel nějaký pán a vysvětlil mi, že nemůže chybět někdo, kdo do třídy nikdy nechodil. S opravou třídnice mi pomohl.

Děti se na ni neptají. To je na tom to nejhorší. Je jim devět a už vědí, na co se ptát nemají.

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

Pod pečetí prosvítají rýhy. Někdo je vyškrábal do dveří zevnitř:
tři krátké čárky, pořád dokola.`] },
  tale: { s: 'print', t: ['Cutting from an almanac', 'Výstřižek z kalendáře'], b: [
`THE KIKIMORA

lives behind the stove, but only while it is cold. She cannot bear fire. She looks like a thin old woman with the legs of a hen. At night she spins, and what she spins cannot be worn.

She keeps a house where she is spoken to. Where a wrong has been done and nobody speaks of it, she grows. She gathers silence as others gather flax.

While a wheel turns in the house she lets people be. She cannot be driven out. She can only be told the truth.`,
`KIKIMORA

bydlí za pecí, ale jen za vyhaslou. Ohně se štítí. Vypadá jako vyhublá stařena se slepičíma nohama. V noci přede, ale to, co upřede, se nosit nedá.

Dům, kde s ní lidé mluví, chrání. Kde se ale stalo bezpráví a všichni o něm mlčí, tam sílí. Živí se tím mlčením.

Když se v domě točí kolovrat, dá na chvíli pokoj. Vyhnat se nedá. Dá se jí jen říct pravda.`] },
  diary1: { s: 'note', t: ['Marie\'s diary, December', 'Mariin deník, prosinec'], b: [
`20 December 1968
We print them on the mill's own duplicator, after shift. Two hundred sheets. Anežka folds. She is quicker than any of us.

29 December
Someone talked. I have moved the leaflets to the mill, dryer 3, nobody looks in there before New Year.
My mill card is at home, on a nail at the back of the shed. We never heat there, so the old one sits there and lets nobody near it. When I need the card, I start the wheel in the kitchen. She hears it, comes out, sits down to it and spins, and I can go to the shed.

31 December
Search at the house at seven. Four men. Polite. Anežka slipped out the back while they were counting my spoons.
I know where she went. She went to save the papers.
They would not let me leave until morning.
They would not even let me light the stove.`,
`20. prosince 1968
Letáky tiskneme po směně na cyklostylu v podniku. Dvě stě kusů. Anežka je skládá a je rychlejší než my všichni.

29. prosince
Někdo nás udal. Letáky jsem schovala v sušárně 3. Do Nového roku tam nikdo nepůjde.
Svoji píchačku do fabriky jsem pověsila doma vzadu v kůlně. Tam se netopí, tak tam sedává ta stará a nikoho k ní nepustí. Když píchačku potřebuju, roztočím v kuchyni kolovrat. Ona ho uslyší, vyjde, sedne si k němu a přede. A já můžu do kůlny.

31. prosince
V sedm večer přišla domovní prohlídka. Čtyři muži, samá slušnost. Když mi počítali lžíce, Anežka utekla zadem.
Vím kam. Šla zachránit letáky.
Do rána mě nepustili z domu.
Nedovolili mi ani zatopit.`] },
  diary2: { s: 'note', t: ['Marie\'s diary, last page', 'Mariin deník, poslední strana'], b: [
`They say I have no daughter. They say it kindly. The doctor says it too. They have a paper with forty-one names.

So I let the stove go out and sat down behind it, where Anežka used to talk to the old one, and I asked.

I said: they have taken her name. Take theirs.

She put her hand on the wheel beside my hand.

Then I took the wheel to pieces and put the parts away all over the house. Nobody is to calm her any more.

I do not think I will be needing the card for the mill any more. Whoever finds it, go to Linex. That is where it all began.`,
`Říkají mi, že žádnou dceru nemám. Říkají to laskavě. I pan doktor. Mají na to papír a na něm čtyřicet jedna podpisů.

Tak jsem nechala kamna vyhasnout a sedla si za ně, kam si Anežka chodila povídat s tou starou. A poprosila jsem ji.

Řekla jsem: vzali jí jméno. Tak ty vezmi jejich.

Položila na kolovrat ruku vedle mojí.

Potom jsem kolovrat rozebrala a díly roznesla po domě. Už ji nemá nikdo uklidňovat.

Píchačku do fabriky už asi nebudu potřebovat. Kdo ji najde, ať jde do Linexu. Tam to všechno začalo.`] },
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
20:40  Přes vrátnici proběhlo dítě. Nahlásil jsem to mistru Kolářovi.
21:05  Kolář: „Jdu se podívat."
21:20  Kolář: „Nikdo tam není." Ani se na mě nepodíval.
23:50  Klepání v potrubí, hala C.
01:30  Klepání.
03:00  Klepání. Nahlášeno řediteli. Ředitel: „To je vzduch v potrubí."
04:10  Ticho.

Další stránky jsou prázdné. Jen časy na ně někdo vyplňuje dál.`] },
  shift: { s: 'form', t: ['Shift book, hall C', 'Kniha směn, hala C'], b: [
`31 December 1968, night
Foreman: J. Kolář

Dryer 3 started 21:15 on the order of the director. Programme: 7 hours, 95 °C.
Door locked. Key handed to the director.

Faults: none.

"None" has been written so many times on the same spot that the pen has gone through the paper.

Start-up for the freight lift: three hall switches OFF, then both steam valves OPEN together.`,
`31. prosince 1968, noční směna
Mistr: J. Kolář

Sušárna 3 spuštěna ve 21:15 na příkaz ředitele. Program: 7 hodin, 95 °C.
Dveře zamčeny. Klíč předán řediteli.

Závady: žádné.

Slovo „žádné" je napsané tolikrát přes sebe, že pero protrhlo papír.

Spuštění nákladního výtahu: VYPNOUT tři vypínače v hale, potom OTEVŘÍT oba parní ventily krátce po sobě.`] },
  director: { s: 'form', t: ['Director to District', 'Dopis ředitele na okres'], b: [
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

sušárnu 3 jsme otevřeli prvního ledna v poledne. Co bylo uvnitř, popisovat nebudu. Zase jsme ji zavřeli.

Navrhuji držet se verze, na které jsme se domluvili. O matku je postaráno. Mistr se hroutí, ale podepíše, když dostane místo jinde. Navrhuji Energetické závody, shánějí nočního dispečera. Spát stejně nemůže.

Plán výroby jsme splnili.

Hradil

Na okraji tužkou: „panel: 3 - 1 - 4 - 2"`] },
  panel: { s: 'print', t: ['Shift signal board', 'Signální panel'], b: [
`Four lamps, four halls. The key cabinet is wired to the board.

A brass plate: "Order according to the director's instruction of 2 January."`,
`Čtyři kontrolky, čtyři haly. Panel ovládá zámek skříňky na klíče.

Na mosazném štítku stojí: „Pořadí podle pokynu ředitele z 2. ledna."`] },
  crew75: { s: 'note', t: ['Notebook of a lineman, 1975', 'Zápisník montéra, 1975'], b: [
`31. 12. 1975
Dispatch says the village is dark but the meter is turning. We came to look.

Jirka went down first. I can hear him in the next tunnel. He says it's fine. He says come here. He says it in the same voice each time.

Jirka stammers. This one doesn't.`,
`31. 12. 1975
Podle dispečinku je celá ves po tmě, ale elektroměr se točí. Jeli jsme to zkontrolovat.

Jirka šel dolů první. Slyším ho z vedlejší chodby. Říká, že je to dobrý a ať jdu za ním. Pořád dokola, pokaždé úplně stejným hlasem.

Jirka koktá. Tenhle ne.`] },
  crew76: { s: 'form', t: ['Work Order 1187/76', 'Příkaz k práci 1187/76'], b: [
`31 December 1976
Place: HLUCHOV, TS 04
Fault: village without power since 16:10
Note: the feeder meter still turns. Find out what.
Issued by: J. Kolář

On the back, in ballpoint:
"There is no such order in the book. I rang the works from the pub. The day dispatcher says the Hluchov line was struck off in 1970. There is no village on the plan. Who sent us?"

And lower down, shakily:
"It knocks behind number three. I took the fuse out of the door lock, now nobody can open it. It still knocks."`,
`31. prosince 1976
Místo: HLUCHOV, TS 04
Závada: obec bez proudu od 16:10
Pozn.: elektroměr na přívodu se točí. Zjistěte proč.
Vystavil: J. Kolář

Na druhé straně propiskou:
„Tenhle příkaz v knize vůbec není. Volal jsem z hospody na závod. Denní dispečer říká, že linku do Hluchova zrušili v sedmdesátém a že na plánu žádná taková obec není. Tak kdo nás sem poslal?"

A níž, roztřeseně:
„Za trojkou něco klepe. Vyndal jsem pojistku z blokování dveří, teď už je nikdo neotevře. Klepe to dál."`] },
  crew77: { s: 'note', t: ['Last page, 1977', 'Poslední strana, 1977'], b: [
`Got the wheel off the pressure door so she can't be let out. Then I understood it's the other way round.

She doesn't want out. She wants somebody to open it and LOOK.

I couldn't. I heard the knocking and I sat here and put my hands over my ears like all the rest of them.

If you're better than me, the wheel is under my coat.`,
`Sundal jsem z těch dveří kolo, aby se nedostala ven. Až pak mi došlo, že je to celé naopak.

Ona nechce ven. Chce, aby někdo otevřel a PODÍVAL SE.

Já to nedokázal. Slyšel jsem to klepání, seděl jsem tady a zacpával si uši, stejně jako oni všichni.

Jestli máš víc odvahy než já, to kolo mám pod kabátem.`] },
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
`Byl ve školní brašně, zabalený ve voskovaném plátně, aby nezvlhl:

ČESKOSLOVENSKÁ SOCIALISTICKÁ REPUBLIKA
RODNÝ LIST

Jméno:    Anežka VRÁNOVÁ
Narozena: 3. března 1959
Bydliště: Hluchov č. p. 17
Matka:    Marie Vránová
Otec:     Josef Vrána

Vzala si ho s sebou. Kdyby je zatkli, chtěla, aby aspoň napsali správně její jméno.`] },
  dryer: { s: 'note', t: ['Dryer 3', 'Sušárna 3'], b: [
`A room of slatted racks. A pair of small boots, set neatly side by side the way you leave them at someone's door.

Two hundred leaflets, folded in three. She finished folding them.

On the inside of the door, at the height of your chest, the paint is worn away in one round patch the size of a child's fist.

There is nobody here. There has not been anybody here for ten years. That is all there is to see, and nobody came to see it.`,
`Místnost plná laťových roštů. Na zemi stojí malé boty, úhledně srovnané vedle sebe, jako když přijdeš k někomu na návštěvu.

Vedle leží dvě stě letáků přeložených natřikrát. Stihla je poskládat všechny.

Na dveřích zevnitř, tak ve výšce tvého hrudníku, je barva sedřená do kolečka. Je velké jako dětská pěst.

Nikdo tu není. Už deset let. Nic víc tu k vidění není, jen se sem za celou dobu nikdo nepřišel podívat.`] },
  locker41: { s: 'note', t: ['Locker 41', 'Skříňka 41'], b: [
`To the crew,

if you are reading this then you opened the door, which is more than I did.

I held the key in my hand. I heard her. I said to the director, "There is someone in there," and he looked at me and said, "Is there?"

And I said no.

One word. Every New Year's Eve I send someone to do what I should have done in one minute. I tell myself it is a repair.

The key to the broadcasting room is here. The amplifier still works. Say her name into the microphone, the day she was born and the number of the house. All of it, out loud, so the whole village has to hear.

The lift will not take you back. Crawl out through the culvert, it leads to the pond.

Jan Kolář`,
`Pro četu,

jestli tohle čtete, otevřeli jste ty dveře. To já nedokázal.

Držel jsem v ruce klíč a slyšel jsem ji. Řekl jsem řediteli: „Někdo tam je." Podíval se na mě a zeptal se: „Opravdu?"

A já řekl, že ne.

Stačilo jediné slovo. Každého Silvestra sem někoho pošlu, aby udělal to, co jsem měl tenkrát za minutu udělat já. Namlouvám si, že jde o opravu.

Tady máte klíč od rozhlasové ústředny na MNV. Zesilovač pořád funguje. Řekněte do mikrofonu její jméno, datum narození a číslo domu. Celé a nahlas, aby to slyšela celá ves.

Zpátky výtahem to nejde. Vylezte kanálem, vede k rybníku.

Jan Kolář`] },
  offer: { s: 'form', t: ['A form, already typed', 'Předvyplněný formulář'], b: [
`I, the undersigned, declare:

In the night of 31 December 1978 I was in Hluchov on a routine repair. I saw nobody. I heard no knocking.

Signature: ....................

The ink is fresh. Next to it lies a pen, and beside the pen the keys to your van.`,
`Já, níže podepsaný, prohlašuji,

že jsem byl v noci na 1. ledna 1979 v Hluchově na běžné opravě. Nikoho jsem neviděl. Žádné klepání jsem neslyšel.

Podpis: ....................

Inkoust ještě nezaschl. Vedle leží pero a klíčky od vaší dodávky.`] },
};
// twelve leaflets, folded in three: collectible, one sentence each
export const LEAFLETS = [
  ['"They have tanks. We have the names of streets, and tonight we took the signs down."', '„Oni mají tanky. My máme názvy ulic a dneska v noci jsme sundali cedule."'],
  ['"Do not be afraid. If you are afraid, be afraid together."', '„Nebojte se. A jestli se bojíte, nebuďte na to sami."'],
  ['"A lie needs forty-one signatures. The truth needs one."', '„Lež potřebuje čtyřicet jedna podpisů. Pravdě stačí jeden."'],
  ['"Write down what you saw today. Date it. Hide it well."', '„Zapište si, co jste dnes viděli. Připište datum a dobře to schovejte."'],
  ['"Folded by A.V., age nine and three quarters."', '„Poskládala A. V., devět let a tři čtvrtě."'],
  ['"Whoever is silent, agrees. Whoever agrees, signs. Whoever signs, forgets."', '„Kdo mlčí, souhlasí. Kdo souhlasí, podepíše. A kdo podepíše, zapomene."'],
  ['"They will say it was not so bad. Ask them who is missing."', '„Budou vám říkat, že to nebylo tak hrozné. Zeptejte se jich, kdo chybí."'],
  ['"Winter is not an argument."', '„Že je zima, není výmluva."'],
  ['"Lend this to a neighbour. If you have no such neighbour, be one."', '„Půjčte to sousedovi, kterému věříte. A když žádného takového nemáte, buďte takovým sousedem vy."'],
  ['"Mum says a stove is a promise."', '„Maminka říká, že dokud se v kamnech topí, někdo na tebe čeká."'],
  ['"If somebody knocks, open."', '„Když někdo klepe, otevřete mu."'],
  ['"There are two hundred of these. I counted."', '„Je jich přesně dvě stě. Počítala jsem je."'],
];

const K = 'KOLÁŘ';
export const TALK = {
  intro: [[K, 'Dispatch to crew. Do you hear me? ... Good. You are the only car I could get up there.', 'Dispečink volá četu. Slyšíte mě? ... Výborně. Jste jediní, koho se mi tam nahoru povedlo dostat.'], [K, 'It has dropped twenty-five degrees since noon. Half the country is going dark. But Hluchov is... particular.', 'Od oběda se ochladilo o pětadvacet stupňů. Půlka republiky je bez proudu. Ale s Hluchovem je to... jiné.'], [K, 'The work order is on the crates by the van. Take the pliers from the back. And do not let that torch run down, it is a dynamo: you crank it.', 'Příkaz k práci leží na bednách vedle dodávky. Vzadu si vezměte kombinačky. A hlídejte si baterku. Je na dynamo, musíte ji natáčet kličkou.']],
  chain: [[K, 'The road is chained? That is... from before. Cut it. I will answer for it.', 'Přes cestu je řetěz? Ten je tam... ještě z dřívějška. Přestřihněte ho, beru to na sebe.']],
  village: [[K, 'You will see the square. Left of the linden is the fire station. There is a stove. Light it, or the cold will do the work for anyone else who wants to.', 'Za chvíli uvidíte náves. Vlevo od lípy je hasičárna a v ní kamna. Hned si zatopte, nebo tam umrznete.'], [K, 'And... if somebody knocks, do not go to look. Pipes. Old pipes.', 'A... kdybyste tam slyšeli klepání, nechoďte za ním. To jsou jen trubky. Staré trubky.']],
  power: [[K, 'I see you on the board. Lights in Hluchov. After... well. After a long time.', 'Vidím to na panelu. V Hluchově se svítí. Po... po hodně dlouhé době.'], [K, 'It is New Year\'s Eve, they will all be at the pub. Go in, tell the chairman to sign your sheet, and you can go home.', 'Je Silvestr, všichni budou v hospodě. Nechte si od předsedy podepsat výkaz a můžete domů.']],
  pubEmpty: [[K, 'Nobody? Forty-one places and nobody. ... How many places did you say?', 'Nikdo tam není? Prostřeno pro jedenačtyřicet lidí a nikde nikdo? ... Kolik jste říkali, že je tam míst?'], [K, 'Look for the chairman. His key opens the committee building, there is a telephone line out. Mine is only a radio.', 'Najděte předsedu. Má klíč od národního výboru a tam je telefon ven. Já tu mám jenom vysílačku.']],
  phone1: [['TELEFON', '...', '...'], ['TELEFON', '(three knocks, close to the receiver)', '(tři zaklepání, těsně u sluchátka)'], [K, 'Who was that? Who rang you? That exchange was taken out in seventy.', 'Kdo to byl? Kdo vám to volal? Tu ústřednu přece zrušili už v sedmdesátém.'], [K, 'Go to the committee. Go now, please.', 'Jděte na národní výbor. Prosím vás, hned.']],
  safe: [[K, 'You opened the safe. Then you have read it. ... I would rather you had not read the last line.', 'Takže jste otevřeli trezor. A četli jste to. ... Poslední podpis jste radši vidět neměli.'], [K, 'Hush. Listen. Do you hear a wheel? While you can still hear it, hurry.', 'Ticho. Poslouchejte. Slyšíte ten kolovrat? Dokud ho slyšíte, tak můžete jít.']],
  school: [[K, 'I had a boy in that school. He sat by the door. He never asked me anything either.', 'Do té školy chodil můj kluk. Seděl u dveří. Ani on se mě nikdy na nic nezeptal.']],
  name1: [[K, 'You found... Do not say it on this frequency. Please. Not yet.', 'Vy jste našli... Neříkejte to do vysílačky. Prosím. Ještě ne.'], [K, 'There was a projector in the second classroom. She took the pictures, the teacher. All of them.', 'Ve čtvrté třídě mají promítačku. Učitelka děti fotila. Všechny.']],
  house: [[K, 'Seventeen. Up the lane, past the chapel. In there she does not spin. You will not hear her coming.', 'Sedmnáctka. Běžte úvozem za kapličku. Tam kolovrat neuslyšíte. A ani ji, až půjde k vám.'], [K, 'How do I know. ... I have had a lot of nights to think about it.', 'Jak to vím? ... Měl jsem spoustu nocí na to, abych o tom přemýšlel.']],
  wheel: [[K, 'It is turning, isn\'t it. I can hear it through your set.', 'Už se točí, že ano? Slyším ho i přes vysílačku.'], [K, 'She hears it too. She is leaving. Go to the shed.', 'Ona ho taky slyší. Už odchází. Běžte do kůlny.']],
  mill: [[K, 'Linex runs by itself. No workers, no orders, no thread on the books. It has fulfilled the plan ten years running.', 'Linex běží sám. Nejsou tam dělníci ani zakázky a v účtech není jediná nit. A stejně už deset let plní plán.'], [K, 'The machines will cover your steps. When you switch them off, they will not.', 'Přes hluk strojů vaše kroky neuslyší. Jakmile je vypnete, uslyší všechno.']],
  lift: [[K, 'That is the lift down to the dryers. I have never told a crew to go down there. They all went on their own.', 'Tím výtahem se jede dolů k sušárnám. Já tam nikdy nikoho neposlal. Každá četa tam šla sama od sebe.'], [K, 'Yes. There were others.', 'Ano. Nejste první.']],
  knock: [['?', '(three knocks from inside the door)', '(tři zaklepání zevnitř na dveře)'], [K, 'I hear it. I always hear it. Pipes, I used to say. Air in the ducts.', 'Slyším to. Pořád to slyším. Vždycky jsem říkal, že jsou to trubky. Že je to vzduch v potrubí.'], [K, 'Knock back. Nobody ever knocked back.', 'Zaklepejte jí zpátky. To ještě nikdo neudělal.']],
  confess: [[K, 'What is in there?', 'Co je uvnitř?'], [K, 'Boots. ... Yes. She would have taken her boots off. She was well brought up.', 'Botičky. ... Ano. Ta by se zula. Byla to slušně vychovaná holka.'], [K, 'I locked it. The director gave the order and I turned the key and I heard her, and he asked me, is there someone, and I said no.', 'Zamkl jsem to já. Ředitel to nařídil a já otočil klíčem. Slyšel jsem ji. Zeptal se mě, jestli tam někdo je, a já řekl, že ne.'], [K, 'There is no work order. There never was. I type one every year.', 'Žádný příkaz k práci neexistuje. Nikdy neexistoval. Píšu ho sám. Každý rok znovu a znovu.'], [K, 'My locker, forty-one, by the culvert. Take the key. Then run, because now she knows that you know.', 'U kanálu je moje skříňka, číslo jedenačtyřicet. Vezměte si z ní klíč. A pak utíkejte. Teď už ví, že to víte.']],
  marsh: [[K, 'That is the retting pond. They soaked the flax in it. Go from lantern to lantern. Do not run on the ice, and do not stand together.', 'To je starý rybník, máčel se v něm len. Jděte od lucerny k lucerně. Na ledě neběhejte a nechoďte těsně u sebe.']],
  midnight: [[K, 'The village has gone dark again. She has pulled it all to the mill. Cut the Linex feeder at the transformer, by hand. Then the amplifier will have power.', 'Zase je všude tma. Všechnu elektřinu stáhla do fabriky. Běžte do trafostanice a ručně odpojte přívod pro Linex. Pak půjde zapnout zesilovač.'], [K, 'They will be standing in the square. The forty. They looked away once. Do not you do it.', 'Na návsi budou stát lidé. Těch čtyřicet. Tenkrát se odvrátili. Vy se dívejte.']],
  linexOff: [[K, 'It stopped. Ten years, and it stopped. ... Go to the broadcasting room. Quickly.', 'Je ticho. Po deseti letech je konečně ticho. ... A teď do rozhlasové ústředny. Pospěšte si.']],
  amp: [[K, 'The valves need to warm up. Forty seconds. Watch the door. If you look at them they cannot come in.', 'Elektronky se musí nahřát, trvá to čtyřicet vteřin. Hlídejte dveře. Dokud se na ně díváte, dovnitř nemůžou.']],
  major: [['TELEFON', 'Good evening. Your van has been pulled out of the snow. The engine is running.', 'Dobrý večer. Vaši dodávku už jsme vyprostili ze sněhu. Motor běží.'], ['TELEFON', 'There is a form on the desk. It is a very short form.', 'Na stole máte formulář. Je velice krátký.'], ['TELEFON', 'Or you may read out a name that is in no register, to a village that is on no map. As you wish. It is your new year.', 'Nebo můžete přečíst jméno, které není v žádné evidenci, vesnici, která není na žádné mapě. Jak chcete. Je to váš nový rok.']],
  crews: [[K, 'You found their notebooks. Jirka. The one who rang the works. The one who covered his ears. ... I typed those orders. I never asked what became of them.', 'Našli jste jejich zápisky. Jirkovy. Toho, co volal na závod. I toho, co si zacpával uši. ... Ty příkazy jsem jim psal já. A nikdy jsem se jich nezeptal, co se s nimi stalo.'], [K, 'There is one signature she has not crossed out. Put your radio to the microphone. ... Let me say it myself.', 'Zbývá ještě jeden podpis, který nepřeškrtla. Můj. Přiložte vysílačku k mikrofonu. ... Řeknu to sám.']],
  wrong: [['?', '(the loudspeakers howl; that is not her)', '(amplióny zavyjí; tohle není ona)']],
};

// ordered objectives; first one whose flag is unset is current
export const GOALS = [
  { c: 1, f: 'orderRead', z: 'road', at: 'order', t: ['Read the work order. It is on the crates beside the van.', 'Přečti si příkaz k práci. Leží na bednách vedle dodávky.'] },
  { c: 1, f: 'i:pliers', z: 'road', at: 'get-pliers', t: ['Take the pliers from the red toolbox behind the van.', 'Vezmi si kombinačky z červené bedýnky za dodávkou.'] },
  { c: 1, f: 'chainCut', z: 'road', at: 'chain', t: ['Follow the power poles down the road. At the end cut the chain that blocks the way.', 'Jdi po silnici podél sloupů. Na konci přestřihni kombinačkami řetěz, který brání v cestě.'] },
  { c: 1, f: 'stove:fire', z: 'fire', t: ['Get warm in the fire station, the red gate left of the square. Coal and matches are in the store (SKLAD), the stove is in the next room.', 'Zahřej se v hasičárně, má červená vrata vlevo na návsi. Uhlí a zápalky jsou ve skladu, kamna ve vedlejší místnosti.'] },
  { c: 1, f: 'i:kTrafo', z: 'fire', t: ['To switch the power on you need to get into the transformer station. The TRAFO key hangs in the fire station, on the wall in the room with the stove.', 'Abys zapnul proud, musíš se dostat do trafostanice. Klíč TRAFO visí v hasičárně na zdi v místnosti s kamny.'] },
  { c: 1, f: 'fusesIn', z: 'trafo', t: ['The transformer station TS 04 behind the pub needs three fuses. Find them and fit them in the box marked POJISTKY:', 'V trafostanici TS 04 za hospodou chybí tři pojistky. Najdi je a osaď do skříňky POJISTKY:'], list: [['fuse:store', ['in the fire station store (SKLAD)', 've skladu hasičárny']], ['fuse:booth', ['in the phone box on the square', 'v telefonní budce na návsi']], ['fuse:trafo', ['in the transformer station itself', 'přímo v trafostanici']]] },
  { c: 1, f: 'power', z: 'trafo', t: ['Switch on the five lines in the transformer station. Work out the order from the rules on the paper on its wall. Only the fifth switch shows whether it was right.', 'Zapni v trafostanici pět linek. Pořadí odvoď z pravidel na papíru na zdi. Jestli bylo správné, se ukáže až po páté páce.'] },
  { c: 2, f: 'pubIn', z: 'pub', t: ['The power is on. Go to the pub U Lípy on the right side of the square and have the chairman sign your sheet.', 'Proud jde. Zajdi do hospody U Lípy na pravé straně návsi, předseda ti má podepsat výkaz.'] },
  { c: 2, f: 'doc:guests', z: 'pub', t: ['Nobody is in the pub. Find out who was supposed to be here: the guest list is on the bar.', 'V hospodě nikdo není. Zjisti, kdo tu měl být: seznam hostů leží na výčepu.'] },
  { c: 2, f: 'i:kCellar', z: 'pub', t: ['Find the chairman. The only locked door is the cellar and he has the key in his coat, in the pub cloakroom (ŠATNA).', 'Najdi předsedu. Zamčený je jen sklep a klíč od něj má předseda v kabátu. Kabát visí v šatně hospody.'] },
  { c: 2, f: 'i:kMnv', z: 'cellar', t: ['Go down to the cellar, door SKLEP at the end of the corridor by the kitchen. The chairman is in the back room. Take the committee key out of his hand.', 'Jdi do sklepa, dveře SKLEP jsou na konci chodby u kuchyně. Předseda je v zadní místnosti. Vezmi mu z ruky klíč od MNV.'] },
  { c: 2, f: 'phone1', z: 'pub', t: ['A telephone is ringing upstairs in the pub, in the corridor by the cellar door. Answer it.', 'Nahoře v hospodě zvoní telefon, je v chodbě u dveří do sklepa. Zvedni ho.'] },
  { c: 3, f: 'mnvIn', z: 'mnv', t: ['Go to the committee building MNV, with two flags, on the west side of the square. The chairman\'s key opens it.', 'Jdi na MNV, je to budova se dvěma vlajkami na západní straně návsi. Odemkneš ji klíčem od předsedy.'] },
  { c: 3, f: 'safe', z: 'mnv', t: ['Find out what the village is hiding: open the safe in the chairman\'s office (PŘEDSEDA). The code is a day and a month. Read the memo on the secretary\'s desk and the minutes in the meeting hall (ZASEDACÍ SÍŇ).', 'Zjisti, co vesnice tají: otevři trezor v kanceláři předsedy. Kód je den a měsíc. Přečti si vzkaz na stole tajemnice a zápis ze schůze v zasedací síni.'] },
  { c: 3, f: 'mnvOut', z: 'mnv', t: ['Someone has sewn the front door shut. Take the scissors by the sewing machine in the secretary\'s office (TAJEMNICE), cut the threads and get out. Hide from her on the way.', 'Někdo zašil hlavní dveře nití. Vezmi si nůžky u šicího stroje v kanceláři tajemnice, přestřihni nitě a dostaň se ven. Cestou se před ní schovávej.'] },
  { c: 4, f: 'schoolIn', z: 'school', t: ['In the safe was the key to the school. Go there, it is north-west of the square, and find out who the girl was that everyone keeps silent about.', 'V trezoru byl klíč od školy. Jdi tam, je na severozápad od návsi, a zjisti, o které holce všichni mlčí.'] },
  { c: 4, f: 'doc:hook', z: 'school', t: ['Go to the school cloakroom (ŠATNA) and look at the last hook, the one without a name.', 'Jdi do školní šatny a prohlédni si poslední háček, ten beze jména.'] },
  { c: 4, f: 'cubby', z: 'school', t: ['The girl\'s things and the key to the gym store (NÁŘAĎOVNA) are locked in the cabinet in the staff room (KABINET). Every child had an animal over the hook in the cloakroom. Who sat where is on the seating plan in the 4th classroom. Set three animals on the cabinet, in this order:', 'Věci té holky a klíč od nářaďovny jsou zamčené ve skříni v kabinetu. Každé dítě mělo v šatně nad háčkem svoje zvířátko. Kdo kde seděl, najdeš v zasedacím pořádku ve 4. třídě. Nastav na skříni tři zvířátka v tomhle pořadí:'], list: [['', ['the child in front of the empty place', 'dítě, které sedělo před prázdným místem']], ['', ['the child behind the empty place', 'dítě, které sedělo za ním']], ['', ['the missing girl', 'holka, která chybí']]] },
  { c: 4, f: 'slides', z: 'school', t: ['Find out where the girl lived. Her teacher took pictures: run the slide projector in the 4th classroom. The new lamp for it is on a crate in the gym store (NÁŘAĎOVNA), you have the key from the cabinet.', 'Zjisti, kde ta holka bydlela. Učitelka děti fotila: spusť promítačku ve 4. třídě. Žárovka do ní leží na bedně v nářaďovně za tělocvičnou, klíč máš ze skříně.'] },
  { c: 5, f: 'seal', z: 'village', t: ['The girl lived in house No. 17. Go up the lane past the chapel and break the red seal on the door.', 'Holka bydlela v domě č. p. 17. Jdi úvozem za kapličku a strhni ze dveří červenou pečeť.'] },
  { c: 5, f: 'stove:house', z: 'house', t: ['The kikimora sits at the back of the shed (KŮLNA), at the end of the hall. Walk, do not run: noise brings her out. Take the coal from the front of the shed and light the kitchen stove. She keeps away from fire, so beside it you are safe, and the heat will thaw the bedroom door.', 'Kikimora sedí vzadu v kůlně, na konci chodby. Choď potichu a neběhej, za hlukem by vyšla ven. Uhlí je v kůlně hned vpředu. Zatop v kuchyni: k ohni nejde, takže u kamen budeš v bezpečí, a teplem povolí i přimrzlé dveře do ložnice.'] },
  { c: 5, f: 'wheelDone', z: 'house', t: ['To get into the LINEX mill you need Marie\'s card. It hangs at the back of the shed (KŮLNA), but the kikimora sits beside it. When the spinning wheel in the kitchen turns, she comes out and sits down to it. It is broken. Find three parts and mend it. Each time you take one she comes to look, so hide or run to the stove:', 'Do fabriky LINEX se dostaneš jen s Mariinou píchačkou. Visí vzadu v kůlně, ale sedí u ní kikimora. Když se v kuchyni roztočí kolovrat, vyjde a sedne si k němu. Ten je rozbitý. Najdi tři díly a oprav ho. Za každým dílem, který vezmeš, se přijde podívat, tak se schovej nebo běž ke kamnům:'],
    list: [['i:band', ['band: on the parlour table', 'šňůra: na stole ve světnici']], ['i:treadle', ['treadle: on the bed in the bedroom', 'šlapka: na posteli v ložnici']], ['i:spindle', ['bobbin: on the bed in the small bedroom', 'cívka: na posteli v pokojíku']]] },
  { c: 5, f: 'i:pass', z: 'house', t: ['The kikimora is coming to the wheel. While it turns she sits and spins, so keep away from her and do not run. Take Marie\'s card from the back wall of the shed (KŮLNA).', 'Kikimora si jde sednout ke kolovratu. Dokud se točí, sedí a přede. Nechoď k ní blízko a neběhej. Vezmi si z kůlny Mariinu píchačku, visí na zadní zdi.'] },
  { c: 6, f: 'punch', z: 'mill', t: ['The girl ran to the LINEX mill that night. It stands at the north end of the village. Marie\'s card gets you through: punch it in the clock by the turnstile.', 'Holka tu noc utekla do fabriky LINEX. Stojí na severním konci vsi. S Mariinou píchačkou se dostaneš dovnitř: píchni si u turniketu.'] },
  { c: 6, f: 'switches', z: 'mill', t: ['You need to get down to the dryers by the lift, but the machines take all the power. Switch off the three rows in the hall:', 'Musíš výtahem dolů k sušárnám, ale všechen proud berou stroje. Vypni v hale tři řady:'], list: [['sw1', ['ŘADA 1: on the far wall', 'ŘADA 1: na protější stěně']], ['sw2', ['ŘADA 2: on the right wall', 'ŘADA 2: na pravé stěně']], ['sw3', ['ŘADA 3: on the left wall', 'ŘADA 3: na levé stěně']]] },
  { c: 6, f: 'i:kDryer', z: 'offices', t: ['The lift needs the dryer key. Go up the stairs (SCHODIŠTĚ) in the corner of the hall to the offices. In the director\'s room (ŘEDITEL) press the four buttons in the order written on the letter on his desk.', 'K výtahu potřebuješ klíč od sušárny. Jdi po schodech v rohu haly do kanceláří. U ředitele zmáčkni čtyři tlačítka v pořadí, které je připsané na dopisu na jeho stole.'] },
  { c: 6, f: 'steam', z: 'mill', t: ['The lift needs steam as well. In the dye house (BARVÍRNA) behind the hall open the valves PÁRA 1 and PÁRA 2. They are at opposite ends: hurry to the second one before the pressure falls.', 'Výtah potřebuje i páru. V barvírně za halou otevři ventily PÁRA 1 a PÁRA 2. Jsou na opačných koncích, k druhému si pospěš, než klesne tlak.'] },
  { c: 6, f: 'liftDown', z: 'mill', t: ['The lift is ready. It is behind the hall (NÁKLADNÍ VÝTAH) and it goes only down, so finish what you want up here first.', 'Výtah je připravený, najdeš ho za halou. Jede jen dolů, tak si nejdřív dodělej, co tu nahoře ještě chceš.'] },
  { c: 7, f: 'i:liftfuse', z: 'dryers', t: ['Something is knocking behind the door of dryer 3. The door has no handwheel and its electric bolt has no fuse. Two dead linemen took them away so that nobody could open it. Search them both, in any order:', 'Za dveřmi sušárny 3 něco klepe. Chybí na nich ruční kolo a v elektrické závoře pojistka. Odnesli je dva montéři, aby dveře nikdo neotevřel. Leží tu mrtví, prohledej oba, na pořadí nezáleží:'], list: [['i:handwheel', ['HANDWHEEL: in the SACK STORE right next to the lift, under his coat', 'RUČNÍ KOLO: ve SKLADU PYTLŮ hned vedle výtahu, pod kabátem']], ['i:liftfuse', ['FUSE: in the FLAX STORE opposite dryer 3, in his breast pocket', 'POJISTKA: ve SKLADU LNU naproti sušárně 3, v náprsní kapse']]] },
  { c: 7, f: 'i:handwheel', z: 'dryers', t: ['Something is knocking behind the door of dryer 3. The door has no handwheel and its electric bolt has no fuse. Two dead linemen took them away so that nobody could open it. Search them both, in any order:', 'Za dveřmi sušárny 3 něco klepe. Chybí na nich ruční kolo a v elektrické závoře pojistka. Odnesli je dva montéři, aby dveře nikdo neotevřel. Leží tu mrtví, prohledej oba, na pořadí nezáleží:'], list: [['i:handwheel', ['HANDWHEEL: in the SACK STORE right next to the lift, under his coat', 'RUČNÍ KOLO: ve SKLADU PYTLŮ hned vedle výtahu, pod kabátem']], ['i:liftfuse', ['FUSE: in the FLAX STORE opposite dryer 3, in his breast pocket', 'POJISTKA: ve SKLADU LNU naproti sušárně 3, v náprsní kapse']]] },
  { c: 7, f: 'knocked', z: 'dryers', t: ['You have both the fuse and the handwheel. Now open DRYER 3. Something behind its door is still knocking:', 'Máš pojistku i ruční kolo. Teď otevři SUŠÁRNU 3. Za jejími dveřmi pořád něco klepe:'], list: [['dryLight', ['Fit the fuse in the box to the right of the door: without power the bolt will not let go', 'Osaď pojistku do skříňky vpravo vedle dveří: bez proudu závora nepovolí']], ['knocked', ['Knock back on the door', 'Zaklepej na dveře']], ['dryerOpen', ['Open the door with the handwheel, hold the key', 'Otevři dveře ručním kolem, klávesu drž']]] },
  { c: 7, f: 'dryerOpen', z: 'dryers', t: ['You have both the fuse and the handwheel. Now open DRYER 3. Something behind its door is still knocking:', 'Máš pojistku i ruční kolo. Teď otevři SUŠÁRNU 3. Za jejími dveřmi pořád něco klepe:'], list: [['dryLight', ['Fit the fuse in the box to the right of the door: without power the bolt will not let go', 'Osaď pojistku do skříňky vpravo vedle dveří: bez proudu závora nepovolí']], ['knocked', ['Knock back on the door', 'Zaklepej na dveře']], ['dryerOpen', ['Open the door with the handwheel, hold the key', 'Otevři dveře ručním kolem, klávesu drž']]] },
  { c: 7, f: 'doc:cert', z: 'dryers', t: ['Go into dryer 3, look at what lies there and open the red satchel.', 'Vejdi do sušárny 3, podívej se, co tam leží, a otevři červenou brašnu.'] },
  { c: 7, f: 'i:kRadio', z: 'dryers', t: ['The lift is broken, the way out is through the culvert. Kolář has released the bolt on the door KANÁL, at the far right end of the tunnels. In that room open locker 41 and take the key: without it you cannot tell the village what happened.', 'Výtah už nejede, ven se dostaneš jen kanálem. Kolář odblokoval závoru na dveřích KANÁL na pravém konci chodeb. V té místnosti otevři skříňku 41 a vezmi z ní klíč. Bez něj vesnici neřekneš, co se stalo.'] },
  { c: 7, f: 'marshIn', z: 'dryers', t: ['You have the key to the broadcasting room. Now crawl out through the culvert KANÁL Č. 3, in the same room as locker 41.', 'Máš klíč od rozhlasové ústředny. Teď vylez ven KANÁLEM Č. 3, je ve stejné místnosti jako skříňka 41.'] },
  { c: 7, f: 'marshOut', z: 'marsh', at: 'toVillage', t: ['You are out, on the pond behind the mill. Go back to the village: walk across the ice from lantern to lantern, do not run, and climb the steps up the dam.', 'Jsi venku, na rybníku za fabrikou. Vrať se do vsi: jdi po ledu od lucerny k lucerně, neběhej, a na konci vylez po schodech na hráz.'] },
  { c: 8, f: 'linexOff', z: 'trafo', t: ['The mill has taken all the power again. In the transformer station TS 04 behind the pub, in the right-hand room, pull out the red LINEX feeder. Hold the key.', 'Fabrika si zase stáhla všechen proud. V trafostanici TS 04 za hospodou vytrhni v místnosti vpravo červený přívod LINEX. Klávesu drž.'] },
  { c: 8, f: 'ampOn', z: 'mnv', t: ['Now the whole village can hear you. In the MNV unlock the broadcasting room (ROZHLAS) at the right end of the corridor and switch on the amplifier.', 'Teď tě může slyšet celá ves. Na MNV odemkni rozhlasovou ústřednu na pravém konci chodby a zapni zesilovač.'], alt: [F => F.ampWarm, ['Hold out in the broadcasting room for 40 seconds, until the amplifier warms up. Watch the door: whoever you look at cannot move.', 'Vydrž v rozhlasové ústředně 40 vteřin, než se zesilovač nahřeje. Hlídej dveře: na koho se díváš, ten se nepohne.']] },
  { c: 8, f: 'ending', z: 'mnv', t: ['Decide. Say into the microphone who the girl was: name, date of birth, house number. It is all on her birth certificate in Papers. Or sign the form on the desk.', 'Rozhodni se. Řekni do mikrofonu, kdo ta holka byla: jméno, datum narození a číslo domu. Všechno je v jejím rodném listu v Dokumentech. Nebo podepiš formulář na stole.'], alt: [F => F.crewsKnown, ['Decide. Say her name, date of birth and house number into the microphone (see her birth certificate in Papers). Or sign the form. Or put the radio to the microphone and let Kolář say it himself.', 'Rozhodni se. Řekni do mikrofonu její jméno, datum narození a číslo domu (jsou v rodném listu v Dokumentech). Nebo podepiš formulář. Nebo přilož k mikrofonu vysílačku, ať to řekne Kolář sám.']] },
];

// what the foreman says to the whole village, if somebody lets him
export const SPEECH = [
  ['This is Jan Kolář. Foreman, shift C.', 'Tady Jan Kolář. Mistr ze směny C.'],
  ['On New Year\'s Eve of sixty-eight I locked dryer number three. There was a child inside. I heard her knocking.', 'Na Silvestra osmašedesát jsem zamkl sušárnu číslo tři. Uvnitř bylo dítě. Slyšel jsem, jak klepe.'],
  ['They asked me if anyone was there. I said no. And then I signed it.', 'Zeptali se mě, jestli tam někdo je. Řekl jsem, že ne. A potom jsem to podepsal.'],
  ['Her name was Anežka Vránová. She was nine years old. There was someone there.', 'Jmenovala se Anežka Vránová. Bylo jí devět let. Byla tam a já to věděl.'],
];
export const ENDINGS = {
  name: [
    ['It is midnight. All over the country people are standing by cold radiators with a glass in their hand, and the radio plays the anthem.', 'Je půlnoc. V celé republice stojí lidé u studených radiátorů, v ruce skleničku, a z rozhlasu hraje hymna.'],
    ['In Hluchov the loudspeakers say a name instead.', 'V Hluchově se místo ní ozve z ampliónů jméno.'],
    ['Anežka Vránová. Born on the third of March 1959. House number seventeen.', 'Anežka Vránová. Narozena třetího března 1959. Číslo popisné sedmnáct.'],
    ['In the square forty figures turn round, one after another, and for the first time in ten years look in the right direction.', 'Čtyřicet postav na návsi se jedna po druhé otočí. Poprvé po deseti letech se neodvracejí.'],
    ['Somebody stops spinning.', 'A kolovrat se zastaví.'],
    ['In the morning the plough finds you by the linden. The driver says there has never been a village here. You give him the name. You make him write it down.', 'Ráno vás u lípy najde řidič pluhu. Tvrdí, že tady žádná vesnice nebyla. Řeknete mu to jméno. A počkáte, až si ho zapíše.'],
  ],
  nameSecret: [['You hand him twelve leaflets, folded in three. He reads one. He looks at the road for a while. Then he puts it inside his coat, on the left side.', 'Podáte mu dvanáct letáků přeložených natřikrát. Jeden si přečte a chvíli se dívá na silnici. Pak si ho schová pod kabát, na levou stranu.'],
    ['He carries it there for almost eleven years. In November 1989 he pins it to the linden, and for the first time nobody tears it down.', 'Nosí ho tam skoro jedenáct let. V listopadu 1989 ho připíchne na lípu a poprvé ho nikdo nestrhne.']],
  sign: [
    ['It is a very short form.', 'Ten formulář je opravdu krátký.'],
    ['The van is warm. The road has been ploughed. Nobody asks you anything, and you notice how pleasant that is.', 'V dodávce je teplo a silnice je prohrnutá. Nikdo se tě na nic neptá. Překvapí tě, jak je to příjemné.'],
    ['In January you are given a better job. In spring, a flat.', 'V lednu dostaneš lepší místo. Na jaře byt.'],
    ['Sometimes at night there is a noise in the pipes. Three short, and a pause.', 'Někdy v noci se z trubek ozve klepání. Třikrát krátce, pak chvíli nic.'],
    ['Air in the ducts, you say, to nobody.', '„To je jen vzduch v potrubí," řekneš si, i když jsi doma sám.'],
    ['31 December 1979. The phone rings. An old man needs a crew for Hluchov. Behind the cold stove, somebody begins to spin.', '31. prosince 1979. Zvoní telefon. Nějaký starý pán shání četu do Hluchova. A za vyhaslými kamny se roztočí kolovrat.'],
  ],
  voice: [
    ['It is midnight. The loudspeakers crackle, and an old man says his own name first.', 'Je půlnoc. V ampliónech zapraská a ozve se starý muž. Nejdřív řekne svoje vlastní jméno.'],
    ['In the square forty mouths open and say it with him. They have known the words for ten years.', 'Čtyřicet lidí na návsi to říká s ním. Ta slova znají už deset let.'],
    ['The red thread reaches the last signature and stops. Then somebody, very carefully, begins to wind it back.', 'Červená nit dojde k poslednímu podpisu a zastaví se. Pak ji někdo začne opatrně namotávat zpátky.'],
    ['Far away, a night dispatcher takes off his headphones. There is a car in the yard, and steps on the stairs. He puts on his good coat and unlocks the door for them.', 'Daleko odtud si noční dispečer sundá sluchátka. Na dvoře zastavilo auto a po schodech někdo jde. Vezme si sváteční kabát a odemkne jim.'],
    ['On the road out of the village stand three old vans, one behind the other. Somebody has brushed the snow off the windscreens.', 'U silnice za vesnicí stojí za sebou tři staré dodávky. Někdo jim z předních skel ometl sníh.'],
    ['A year later, on New Year\'s Eve, the phone does not ring. You stay up anyway. At midnight you knock on the pipe, three times. And somewhere in the building, somebody knocks back.', 'Za rok na Silvestra telefon nezazvoní. Stejně nejdeš spát. O půlnoci třikrát zaklepeš na trubku. A někde v domě ti někdo zaklepe zpátky.'],
  ],
};
TALK.stoveTip = [[K, 'Good, you have fire. There is a time clock by every stove in that village. Punch in. If something happens, that is where I will start looking for you.', 'Dobře, máte oheň. U každých kamen v té vsi visí píchačky. Píchněte si. Kdyby se něco stalo, tam vás začnu hledat.']];
TALK.keyTrafo = [[K, 'The transformer stands behind the pub, down the lane by the shop. You will need three fuses. There used to be one in the telephone box. Do not ask me why.', 'Trafo stojí za hospodou, uličkou kolem Jednoty. Budete potřebovat tři pojistky. Jedna bývala v telefonní budce. Neptejte se proč.']];
TALK.stoveHouse = [[K, 'Smoke from number seventeen. If anyone were alive to see it, they would shut their curtains.', 'Kouř ze sedmnáctky. Kdyby to měl kdo vidět, zatáhl by záclony.']];

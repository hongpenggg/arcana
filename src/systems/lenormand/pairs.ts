/**
 * Curated pair readings, each written by hand (Arcana editorial).
 * "a+b" reads the same in either order; "a>b" applies only when a lies before b.
 */
export const PAIR_LINES = `
1+2|luck|Good news, or a lucky visit that should be taken up at once.
1+5|body|News about health, or slow progress finally showing movement.
1+8|endings|Word that something is over; a visit that closes a chapter.
1+16|hope|The news you have been hoping for is on the way.
1+24|love|A suitor, or a declaration of affection on its way to you.
1+25|commitment|An offer or proposal arrives.
1+27|news|A delivery or an important message, arriving soon.
1+28|person|A man arrives, or a man brings the news.
1+29|person|A woman arrives, or a woman brings the news.
1+34|money|Money is on its way, or news about business.
2+8|endings|Luck runs out, or a short reprieve from an ending.
2+23|loss|A lucky chance is being frittered away.
2+24|love|A happy, light-hearted romance.
2+33|solution|A fortunate answer that comes almost by chance.
2+34|money|A small windfall or a lucky deal.
3+10|sudden|A trip cut short, or a sudden departure.
3>4|movement|A journey that brings you home, or someone from afar entering the household.
4>3|movement|Leaving home: a departure, a move abroad.
3+19|movement|A border, a foreign authority or a long solitary journey.
3+22|choice|Choosing between destinations or routes.
3+27|news|Word from abroad, or travel documents.
3+34|money|International trade; money earned or spent at a distance.
3+24|love|A long-distance love.
3+35|movement|Work abroad that lasts, or coming safely into harbour.
4+5|home|A long-established family home; health at home.
4+8|endings|A household chapter closes: clearing out, or gloom under the roof.
4+17|home|Moving house, or renovating the one you have.
4+18|loyalty|A trusted friend who is like family.
4+21|obstacle|A stalled property matter, or distance within the household.
4+23|loss|Repairs, damp and small costs at home.
4+25|commitment|A lease, a mortgage or a shared home.
4+28|person|The man of the house, or a man at home.
4+29|person|The woman of the house, or a woman at home.
4+33|solution|Securing a home; the right property.
4+34|money|Property value and household income.
4+19|home|A block of flats, or a house with an official purpose.
5+8|body|Low energy and a need to rest; if health worries you, ask a doctor rather than the cards.
5+19|body|A clinic or hospital; long life.
5+31|body|Vitality returning.
5+35|stability|Deep, lasting roots; a lifelong path.
5+23|body|Stress draining the body’s reserves.
6+1|doubt|Confusing news; wait for the second message.
6+24|love|Mixed feelings.
6+25|commitment|Doubts about a promise or unclear terms.
6+27|news|An unclear or worrying message that needs checking.
6+31|doubt|The confusion burns off and things become plain.
6+33|solution|The fog lifts: a clear answer is found in the muddle.
6+34|money|Uncertain finances.
6+26|knowledge|Murky facts; something deliberately obscured.
7+14|desire|Deliberate deceit; do not take claims at face value.
7+18|loyalty|A friend whose loyalty is in question, or a tangle involving a friend.
7+24|love|Desire that complicates the heart; possible jealousy.
7+25|commitment|A complicated contract or a bond with a third party in it.
7+29|person|A shrewd or alluring woman, or a woman facing a tangle.
7+28|person|A man caught in a complication.
7+22|choice|A roundabout route; more than one detour.
8+13|beginnings|One thing ends and another starts: a clean restart.
8+24|love|Heartache; a love being mourned.
8+25|commitment|A contract ends or a relationship closes.
8+31|success|Recovery from a low point.
8+33|solution|A definitive conclusion; the matter is settled.
8+34|money|Funds dry up or an account is closed.
9+24|love|A romantic gesture given with real feeling.
9+25|commitment|A joyful engagement or a welcome offer.
9+27|news|An invitation or a greeting card.
9+31|joy|A thoroughly happy occasion; congratulations.
9+20|society|A celebration or party.
9+13|joy|A delightful surprise for or from a child.
10+1|sudden|A sudden visit or an abrupt piece of news.
10+8|endings|A sharp, final ending.
10+24|love|A wounded heart; a painful break.
10+25|commitment|A contract or engagement is severed.
10+27|news|A cancellation notice.
10+31|success|A harvest: quick results from earlier work.
10+34|money|A sudden cut in income or a sharp expense.
10+5|body|Surgery or a sudden health matter; seek proper medical advice for anything real.
11+12|talk|Heated discussion, everybody talking at once.
11+24|love|Passion, or lovers’ quarrels.
11+27|talk|An argument in writing; a stern letter.
11+25|commitment|Negotiating terms, or a recurring quarrel within a bond.
11+5|body|A training routine; exercise for health.
11+26|knowledge|Study by repetition; practice.
12+27|talk|Messaging back and forth; a flurry of correspondence.
12+20|society|Public chatter and gossip.
12+25|commitment|A couple, or talks leading to an agreement.
13+17|beginnings|A new arrival or a fresh chapter taking off.
13+18|loyalty|A young friend, or a new and trusting friendship.
13+24|love|New love.
13+34|money|A small income or a new venture.
14+25|commitment|A suspicious contract; read it twice.
14+34|work|Earning your living; also a warning about financial trickery.
14+35|work|A secure job.
14+27|news|A scam message or a misleading document.
14+18|loyalty|A false friend.
15+34|money|Substantial wealth, or a manager of money.
15+19|power|A large corporation or a government authority.
15+25|commitment|A powerful partner; a major contract.
15+24|love|A big-hearted protector; strong affection.
16+22|choice|Many promising options; follow the one that matches your aim.
16+33|hope|The goal is within reach; a sign you can trust.
16+26|knowledge|Study of science, astrology or anything hidden in patterns.
16+20|society|A wide network or an online audience.
17+3|movement|Emigration or a major relocation.
17+28|person|A change involving a man.
17+29|person|A change involving a woman.
17+31|success|A change clearly for the better.
18+24|love|Devoted affection; friendship turning to love.
18+31|loyalty|A true and generous friend.
18+25|loyalty|A loyal partnership.
19+27|news|An official letter.
19+25|commitment|A legal contract or civil marriage.
19+36|burden|A heavy bureaucratic duty.
19+23|loss|Loneliness wearing on the spirit; an institution in decline.
20+1|news|News going public.
20+24|love|A dating scene, or love shown openly.
20+26|knowledge|A secret society or a private event; a published book.
20+15|power|A public figure.
21+1|obstacle|Delayed news or a visitor held up.
21+22|choice|A blocked path; find another way round.
21+33|solution|The obstacle gives way; you find the pass.
21+28|obstacle|A man who is hard to move, or in your way.
22+25|choice|A decision about a commitment.
22+36|burden|A fateful decision.
23+24|loss|Affection worn thin by worry.
23+34|money|Money slipping away; check for losses and theft.
23+27|loss|A lost or damaged document.
24+25|love|Engagement or marriage; love made official.
24+27|love|A love letter.
24+36|love|A heavy heart; a love that asks for sacrifice.
25+26|knowledge|A confidential agreement.
25+27|commitment|A written contract or a certificate.
25+35|commitment|A lasting bond.
26+27|knowledge|Confidential documents; a letter with something hidden in it.
26+33|solution|The secret comes out; an answer found through study.
26+31|knowledge|Truth brought to light.
27+31|news|Excellent written news.
27+36|news|Sad or serious news in writing.
28+29|love|The two people face each other: the relationship itself is the subject.
28+24|love|A man in love, or a man dear to you.
29+24|love|A woman in love, or a woman dear to you.
30+24|love|A tender, mature love.
30+4|home|A peaceful home, or older relatives.
30+19|peace|Retirement; quiet old age.
31+33|success|Assured success; the clearest yes in the deck.
31+34|money|Financial prosperity.
32+31|success|Fame and acclaim; day and night both favour you.
32+24|love|Deep romantic feeling.
32+6|doubt|Unsettled moods and unfounded fears.
32+19|feeling|Official recognition or an award.
33+24|love|The key to the heart: an important love.
33+35|stability|Certain security; a position that will hold.
34+35|money|Stable income from a business.
35+31|success|Lasting success.
35+36|burden|Being held fast by a duty; patient endurance.
36+33|solution|A burden that turns out to matter; fate settles it.
36+31|success|Relief: the trial ends in the light.
`;

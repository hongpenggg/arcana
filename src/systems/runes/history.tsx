import { SourceList } from '../../ui/index.js';
import { RUNE_SOURCE_IDS } from './sources.js';

export function RunesHistory() {
  return (
    <section className="max-w-reading space-y-3" aria-label="History of runes">
      <h2 className="text-2xl">Runes were writing</h2>
      <p>
        Runes are letters, used to write Germanic languages from about the second century. The oldest row has 24 signs and is called the
        Elder Futhark after its first six. The Vadstena bracteate, a gold pendant of about 500, shows the row divided into three groups of
        eight, later called ættir. In Scandinavia the row was cut to 16 signs; in England it grew.
      </p>
      <h2 className="text-2xl">Tacitus and the marked twigs</h2>
      <p>Around 98 CE the Roman historian Tacitus wrote of the Germans:</p>
      <blockquote className="rn-quote">
        “Their method of divining by lots is exceeding simple. From a tree which bears fruit they cut a twig, and divide it into two
        small pieces. These they distinguish by so many several marks, and throw them at random and without order upon a white garment.”
      </blockquote>
      <p>
        Translation by Thomas Gordon. Tacitus does not say the marks were runes, and no source explains what they were or how they were
        read.
      </p>
      <h2 className="text-2xl">Odin in the Hávamál</h2>
      <blockquote className="rn-quote">“I took up the runes, shrieking I took them, And forthwith back I fell.”</blockquote>
      <p>
        In this Old Norse poem, written down in the thirteenth century, Odin hangs on a windy tree for nine nights to win the runes
        (translation by Bellows, 1923). It shows that runes were thought of as powerful knowledge. It does not describe drawing lots or
        give meanings for single runes.
      </p>
      <h2 className="text-2xl">Modern casting</h2>
      <p>
        Casting runes for guidance as people do today took shape mostly in the twentieth century. Ralph Blum’s The Book of Runes (1982)
        made it widely popular and added a blank rune. The blank has no historical basis and is not used here.
      </p>
      <p>
        Guido von List’s “Armanen” runes, published in the 1900s, are a different, invented set of 18 signs. They are not the Elder
        Futhark.
      </p>
      <h2 className="text-2xl">Misuse by hate groups</h2>
      <p>
        The Nazis adopted several runes, among them forms of the s, t and o runes, and some white supremacist groups still use them. The
        letters themselves are far older and are also used by historians and by people with no such views; context decides.
      </p>
      <h2 className="text-2xl">Sources</h2>
      <SourceList ids={RUNE_SOURCE_IDS} />
    </section>
  );
}

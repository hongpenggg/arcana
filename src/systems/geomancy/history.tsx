import { SourceList } from '../../ui/index.js';
import { GEOMANCY_SOURCE_IDS } from './sources.js';

export function GeomancyHistory() {
  return (
    <section className="geo-history max-w-reading space-y-3" aria-label="History of geomancy">
      <h2 className="text-2xl">History</h2>
      <h3 className="text-xl">In Arabic</h3>
      <p>
        ʿIlm al-raml, the science of sand, made figures from points marked in sand or dust, later also on paper. It was a developed art
        in the medieval Islamic world, with a large written literature; a body of much copied treatises goes under the name of al-Zanati.
        A brass device of 1241–42, now in the British Museum, let its user produce figures by turning dials.
      </p>
      <p>
        It had critics as well as users. Ibn Khaldun describes it in the Muqaddimah (1377) and rejects its claim to reveal what is hidden.
      </p>
      <h3 className="text-xl">Into Latin</h3>
      <p>
        In the twelfth century geomancy was translated into Latin. Hugo of Santalla’s Ars geomantiae, presented as a translation from
        Arabic, is among the earliest. European writers tied the figures ever more closely to planets, signs and the twelve houses.
        Christopher Cattan’s handbook appeared in French in 1558, a short work printed under Agrippa’s name appeared in English in 1655,
        and Robert Fludd wrote at length on the art in the early seventeenth century.
      </p>
      <h3 className="text-xl">Related traditions, with their own authority</h3>
      <p>
        Systems that also work with sixteen four-part figures are practised elsewhere, among them sikidy in Madagascar, which shows
        clear Arabic influence, and Ifá among the Yoruba of West Africa. They are living traditions with their own specialists, texts and
        rules. This app does not simulate them, and European geomancy should not be used to interpret them.
      </p>
      <h3 className="text-xl">What is missing here</h3>
      <p>
        Arabic names for the figures are not listed: we could not check them against a source we trust enough. Fludd’s own sign
        attributions are also left out for the same reason.
      </p>
      <h3 className="text-xl">Sources</h3>
      <SourceList ids={GEOMANCY_SOURCE_IDS} />
    </section>
  );
}

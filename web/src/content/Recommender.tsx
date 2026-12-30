import Glance from "../components/Glance";
import SpecLine from "../components/SpecLine";

const REPO = "https://github.com/Ghobi-A/Demand-Intelligence";

/** NDCG@10 change per test quarter, from reports/recsys/study/rolling_test_results.csv. */
const QUARTERS = [
  ["Q4 2016", "+21%", "+47%", "+13%"],
  ["Q1 2017", "+24%", "+49%", "+15%"],
  ["Q2 2017", "+16%", "+50%", "+14%"],
  ["Q3 2017", "+7%", "+17%", "−21%"],
  ["Q4 2017", "+7%", "+27%", "+17%"],
];

export default function Recommender() {
  return (
    <article id="file-rec" className="project project-data" aria-labelledby="rec-title">
      <div className="project-top eyebrow"><span><span className="project-number" aria-hidden="true">01</span>GA-RC-11 / Recommender systems</span><span className="badge">Offline benchmark · five quarters</span></div>
      <div className="project-grid">
        <div className="project-copy">
          <h3 id="rec-title">Steam Game<br /><em>Recommender.</em></h3>
          <SpecLine a="Player" b="Next game" />
          <p className="problem">Which games should a store show each player next?</p>
          <Glance decision="Choose the games to show each player."
            baseline="A fixed 50/50 blend, and a list of recently popular games."
            result="A blend with learned weights beat the fixed blend in all five test quarters, by 7% to 24% NDCG@10."
            limit="Reviews stand in for interest. No sales or retention effect has been measured." />
          <ul className="tags" aria-label="Technologies"><li>Python</li><li>NumPy / SciPy</li><li>scikit-learn</li><li>FastAPI</li><li>Docker</li></ul>
          <div className="actions"><a className="button primary" href="#GA-RC-11">Open study <span aria-hidden="true">→</span></a><a className="button" href={`${REPO}/blob/main/docs/RECOMMENDER_CASE_STUDY.md`} target="_blank" rel="noopener noreferrer">Full case study ↗</a></div>
          <div className="text-links"><a href={REPO} target="_blank" rel="noopener noreferrer">View code ↗</a></div>
        </div>
        <figure className="evidence-panel benchmark">
          <h4 className="panel-title">Matrix factorisation alone was not reliable. The blend was.</h4>
          <table className="data-table">
            <caption>Change in NDCG@10 by test quarter</caption>
            <thead><tr><th scope="col">Quarter</th><th scope="col">Blend vs fixed blend</th><th scope="col">Blend vs recent popularity</th><th scope="col">Matrix factorisation vs recent popularity</th></tr></thead>
            <tbody>{QUARTERS.map(([quarter, ...gains]) => <tr key={quarter}><th scope="row">{quarter}</th>{gains.map((gain, i) => <td key={i}>{gain}</td>)}</tr>)}</tbody>
          </table>
          <figcaption>4.83M public reviews, 30,000 sampled players a quarter. Q4 2017 was reused during development, so treat it as less independent. <a href={`${REPO}/blob/main/reports/recsys/study/rolling_test_results.csv`} target="_blank" rel="noopener noreferrer">Source table ↗</a></figcaption>
        </figure>
      </div>
      <details className="case-study" id="GA-RC-11"><summary aria-controls="rec-case"> View case study <span className="sr-only">— Steam Game Recommender</span><span className="case-symbol" aria-hidden="true">+</span></summary>
        <div className="case-content" id="rec-case"><div className="case-grid">
          <section><h4>The question</h4><p>Does collaborative filtering beat simply showing what is popular now?</p></section>
          <section><h4>Method</h4><p>Train on the past, test on the next quarter and rank every game in the catalogue. Settings and blend weights were chosen on validation data only.</p></section>
          <section><h4>Result</h4><p>Matrix factorisation beat recent popularity in four quarters and lost the fifth by 21%. Blending it with recent popularity and item similarity won every quarter.</p></section>
          <section><h4>Why popularity is hard to beat</h4><p>Two thirds of accounts have one review, so there is little personal history to learn from. Interest also moves quickly towards new releases.</p></section>
          <section><h4>Next test</h4><p>An A/B test on conversion. At a 2% baseline, detecting a 0.2-point change needs about 77,000 players in each group.</p></section>
        </div></div>
      </details>
    </article>
  );
}

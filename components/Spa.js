import Photo from './Photo';

export default function Spa() {
  return (
    <section id="spa" className="sec spa" data-sec="" data-tone="mist" aria-labelledby="h-spa">
      <div className="spa-main"><div className="ph"><Photo name="s-main" alt="Sakanti Spa garden pavilions with curtains around a plunge pool" sizes="(min-width: 1000px) 56vw, 100vw" /></div></div>
      <div className="spa-txt">
        <h2 id="h-spa" data-split="">Sakanti Spa</h2>
        <div className="spa-go" data-rise=""><p className="facts">9 a.m. to 9 p.m.</p><a href="#book" className="btn" data-type="spa">Reserve a treatment</a></div>
      </div>
      <div className="spa-herb"><div className="ph"><Photo name="s-04" alt="Herbs, spices and a frangipani flower prepared for a spa ritual" sizes="(min-width: 1000px) 44vw, 100vw" w={960} h={700} /></div></div>
      <div className="spa-kids">
        <div className="pic"><div className="ph"><Photo name="f-kids" alt="The Anvaya Kids Club playroom with a lighthouse mural" sizes="(min-width: 1000px) 22vw, 50vw" w={1050} h={700} /></div></div>
        <h3>Kids Club</h3><p className="facts">Ages 4 to 12</p>
      </div>
      <div className="spa-gym">
        <div className="pic"><div className="ph"><Photo name="f-gym" alt="Fitness Center with treadmills and bicycles facing the garden" sizes="(min-width: 1000px) 22vw, 50vw" w={960} h={700} /></div></div>
        <h3>Fitness Center</h3><p className="facts">Weights and cardio</p>
      </div>
    </section>
  );
}

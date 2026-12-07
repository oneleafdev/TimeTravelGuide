import { ArrowLeft, ArrowRight, ArrowUpRight, FlaskConical, Gem, Waves } from 'lucide-react';
import { Link, useParams } from 'react-router';
import { MissingPage } from '../library/Home';
import { topicPath } from '../wilderness/model';
import { craftsModule } from '../library/model';
import { craftPath, craftsPath, findCraft, tutorials } from './model';

const icons: Record<string, typeof FlaskConical> = {
  brewing: FlaskConical,
  salt: Waves,
  glass: Gem,
};

export function CraftsDirectory() {
  return (
    <article className="wrap page crafts">
      <Link className="text-link" to="/?section=library"><ArrowLeft size={18} aria-hidden="true" /> 卷目</Link>
      <div className="directory-header"><h1>{craftsModule.title}</h1></div>
      <ul className="poem-grid wilderness-grid">
        {tutorials.map(({ id, title }) => {
          const Icon = icons[id] ?? FlaskConical;
          return (
            <li key={id}>
              <Link className="poem-card guide-card" data-craft={id} to={craftPath(id)}>
                <div className="volume-top"><Icon size={29} aria-hidden="true" /><ArrowRight size={20} aria-hidden="true" /></div>
                <h2>{title}</h2>
              </Link>
            </li>
          );
        })}
      </ul>
    </article>
  );
}

export function CraftReader() {
  const { craftId } = useParams();
  const craft = findCraft(craftId);
  if (!craft) return <MissingPage />;
  const Icon = icons[craft.id] ?? FlaskConical;
  return (
    <article className="wrap page crafts">
      <nav className="reader-breadcrumb" aria-label="当前卷">
        <Link className="text-link" to={craftsPath}><ArrowLeft size={18} aria-hidden="true" /> {craftsModule.title}</Link>
      </nav>
      <header className="guide-heading" data-craft={craft.id}>
        <Icon size={30} aria-hidden="true" />
        <h1>{craft.title}</h1>
        <p>{craft.priority}</p>
      </header>
      <div className="reader-grid guide-body">
        <section className="poem-notes note-block guide-steps" aria-label="做法">
          <div className="craft-materials"><h2>手边要有什么</h2><p>{craft.materials}</p></div>
          <ol>{craft.steps.map(({ title, body }) => (
            <li key={title}><h2>{title}</h2><p>{body}</p></li>
          ))}</ol>
          <div className="guide-result"><h2>能做到什么</h2><p>{craft.result}</p></div>
        </section>
        <aside className="poem-notes">
          <section className="note-block guide-cautions">
            <h2>注意事项</h2>
            <ul>{craft.avoid.map((item) => <li key={item}>{item}</li>)}</ul>
          </section>
          {craft.notes && <section className="note-block"><h2>工艺来历</h2><p>{craft.notes}</p></section>}
          <section className="note-block sources">
            <h2>参考资料</h2>
            <ul>{craft.sources.map(({ label, url }) => (
              <li key={url}><a href={url} target="_blank" rel="noreferrer">{label} <ArrowUpRight size={16} aria-hidden="true" /></a></li>
            ))}</ul>
          </section>
          {craft.id === 'salt' && <Link className="text-link" to={topicPath('island-salt')}>海岛晒盐 <ArrowRight size={16} aria-hidden="true" /></Link>}
        </aside>
      </div>
    </article>
  );
}

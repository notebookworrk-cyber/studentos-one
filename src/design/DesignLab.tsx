import { useState } from 'react';
import { Badge, Button, Card, Checkbox, EmptyState, Field, IconButton, Input, ProgressBar, ProgressRing, Select, Skeleton, Switch, Tabs, Textarea, Tooltip } from './primitives';
import { Icon, type IconName } from './Icon';

const icons: IconName[] = ['home', 'study', 'notes', 'focus', 'planner', 'ai', 'progress', 'settings', 'search', 'plus'];

export function DesignLab() {
  const [tab, setTab] = useState('buttons');
  return (
    <div className="page page--pad">
      <div className="page__header">
        <div>
          <h1 className="page__title">Design Lab</h1>
          <p className="page__subtitle">The primitive library and token system used across StudentOS ONE.</p>
        </div>
        <Badge tone="neutral">Development route</Badge>
      </div>

      <Tabs label="Component groups" value={tab} onChange={setTab} items={[
        { id: 'buttons', label: 'Buttons' }, { id: 'fields', label: 'Fields' },
        { id: 'feedback', label: 'Feedback' }, { id: 'icons', label: 'Icons' },
      ]} />

      <div className="u-col u-gap-4 u-mt-5">
        {tab === 'buttons' ? (
          <Card>
            <h2 className="card__title u-mb-4">Buttons</h2>
            <div className="u-row u-wrap u-gap-3">
              <Button variant="primary">Primary</Button>
              <Button>Default</Button>
              <Button variant="ghost">Ghost</Button>
              <Button variant="danger">Danger</Button>
              <Button size="sm" icon="plus">Small</Button>
              <Button size="lg" icon="check">Large</Button>
              <Button disabled>Disabled</Button>
              <IconButton label="Search" icon="search" />
              <IconButton label="Active" icon="ai" active />
              <Tooltip label="A tooltip"><IconButton label="Tooltip example" icon="bell" /></Tooltip>
            </div>
          </Card>
        ) : null}

        {tab === 'fields' ? (
          <Card>
            <h2 className="card__title u-mb-4">Fields</h2>
            <div className="settings-form">
              <Field label="Text input"><Input placeholder="Type here…" /></Field>
              <Field label="Select"><Select><option>One</option><option>Two</option></Select></Field>
              <Field label="Textarea"><Textarea placeholder="Longer text…" /></Field>
              <Field label="With hint" hint="This is a hint"><Input /></Field>
              <Checkbox label="Checkbox" defaultChecked />
              <Switch label="Switch" defaultChecked />
            </div>
          </Card>
        ) : null}

        {tab === 'feedback' ? (
          <>
            <Card>
              <h2 className="card__title u-mb-4">Progress</h2>
              <div className="u-row u-gap-6">
                <div style={{ flex: 1 }}><ProgressBar value={64} label="Example progress" /></div>
                <ProgressRing value={72} size={92}><span className="u-mono">72%</span></ProgressRing>
              </div>
              <div className="u-row u-wrap u-gap-2 u-mt-4">
                <Badge>Neutral</Badge><Badge tone="success">Success</Badge><Badge tone="warning">Warning</Badge><Badge tone="danger">Danger</Badge>
              </div>
            </Card>
            <Card><EmptyState icon="sparkle" title="Empty state" description="Used when a list has no records." /></Card>
            <Card><div className="u-col u-gap-2"><Skeleton variant="title" /><Skeleton variant="line" /><Skeleton variant="card" /></div></Card>
          </>
        ) : null}

        {tab === 'icons' ? (
          <Card>
            <h2 className="card__title u-mb-4">Icon set</h2>
            <div className="u-row u-wrap u-gap-4">
              {icons.map((name) => (
                <div key={name} className="u-col u-center u-gap-2"><Icon name={name} size={24} /><span className="u-caption">{name}</span></div>
              ))}
            </div>
          </Card>
        ) : null}
      </div>
    </div>
  );
}

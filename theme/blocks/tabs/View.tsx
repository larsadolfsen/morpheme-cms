import { Tab, Tabs } from '@theme/ui/Tabs';
import type { TabsView } from '@morphemecms/cms/src/standard/tabs/view';
import { useInText } from '@morphemecms/cms/src/standard/view';

export default function TabsBlock({ view, headingId }: { view: TabsView; headingId?: string }) {
  return (
    <nav className={useInText('mo-block-tabs')} aria-labelledby={headingId}>
      <Tabs kind="primary">
        {view.tabs.map((tab, i) => (
          <Tab key={i} href={tab.href} selected={tab.selected} icon={tab.icon}>
            {tab.text}
          </Tab>
        ))}
      </Tabs>
    </nav>
  );
}

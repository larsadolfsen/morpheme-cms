import { useState, type ReactNode } from 'react';
import {
  SiteBadge,
  SiteButton,
  SiteCircularProgressIndicator,
  SiteCard,
  SiteIconButton,
  SiteLinearProgressIndicator,
  SiteListItem,
  SiteLoadingIndicator,
  SiteNavigationDrawer,
  SiteNavigationDrawerItem,
  SiteNavigationDrawerRow,
  SiteSnackbar,
  SiteTooltip,
} from '../../../themeUi';
import SkeletonLoader, { SkeletonRegion } from '@theme/ui/SkeletonLoader';
import { Svg } from '../../../icon';
import { Example as Group, named, Part } from '../../components/PartsShown';
import { Preview } from '../../components/Preview';
import { t } from '../../../i18n';

const say = t.parts.screens.communication;
const eg = t.parts.screens.example;

const Example = ({ name, children }: { name: string; children: ReactNode }) => (
  <div className="mo-editor-comm-example">
    {children}
    <span className="mo-editor-comm-example-name">{name}</span>
  </div>
);

function SkeletonExample() {
  const [loading, setLoading] = useState(true);
  return (
    <div className="mo-editor-comm-skeleton">
      <SiteButton kind="outlined" onClick={() => setLoading(!loading)}>
        {loading ? say.showLoaded : say.showLoading}
      </SiteButton>
      <div className="mo-editor-comm-examples">
        <Example name={say.listRow}>
          <SkeletonRegion
            loading={loading}
            skeleton={
              <div className="mo-editor-comm-skeleton-row mo-list__item-container mo-list__item-two-line">
                <SkeletonLoader shape="circle" />
                <div className="mo-editor-comm-skeleton-lines">
                  <SkeletonLoader shape="text" width="60%" />
                  <SkeletonLoader shape="text" width="40%" />
                </div>
              </div>
            }
          >
            <SiteListItem leadingAvatar={say.rowTitle.slice(0, 1)} headline={say.rowTitle} supporting={say.rowText} />
          </SkeletonRegion>
        </Example>
        <Example name={say.block}>
          <SkeletonRegion loading={loading} skeleton={<SkeletonLoader shape="rectangle" />}>
            <SiteCard kind="filled" headline={say.loadedContent} />
          </SkeletonRegion>
        </Example>
      </div>
    </div>
  );
}

export default function CommunicationParts() {
  return (
    <>
      <Part name="Badge" m3="md.comp.badge" use={say.badge}>
        <Preview>
          <div className="mo-editor-comm-examples">
            <Example name={say.dot}>
              <SiteBadge label={say.new}>
                <Svg name="mail" size={24} />
              </SiteBadge>
            </Example>
            <Example name={say.number}>
              <SiteBadge count={3} label={say.count(3)}>
                <Svg name="mail" size={24} />
              </SiteBadge>
            </Example>
            <Example name={say.many}>
              <SiteBadge count={1200} label={say.count(1200)}>
                <Svg name="mail" size={24} />
              </SiteBadge>
            </Example>
            <Example name={say.onIconButton}>
              <div className="mo-editor-comm-badges">
                <SiteBadge>
                  <SiteIconButton icon="mail" label={`${say.messages}, ${say.new}`} />
                </SiteBadge>
                <SiteBadge count={3}>
                  <SiteIconButton icon="mail" label={`${say.messages}, ${say.count(3)}`} />
                </SiteBadge>
              </div>
            </Example>
            <Example name={say.statusTones}>
              <div className="mo-editor-comm-badges-wide">
                <SiteBadge tone="ok" label={say.toneOk}>
                  <Svg name="mail" size={24} />
                </SiteBadge>
                <SiteBadge tone="minor" label={say.toneMinor}>
                  <Svg name="mail" size={24} />
                </SiteBadge>
                <SiteBadge tone="major" label={say.toneMajor}>
                  <Svg name="mail" size={24} />
                </SiteBadge>
                <SiteBadge tone="unknown" label={say.toneUnknown}>
                  <Svg name="mail" size={24} />
                </SiteBadge>
              </div>
            </Example>
          </div>
          <SiteNavigationDrawer>
            <SiteNavigationDrawerRow>
              <SiteNavigationDrawerItem href="">{say.home}</SiteNavigationDrawerItem>
            </SiteNavigationDrawerRow>
            <SiteNavigationDrawerRow>
              <SiteNavigationDrawerItem href="">
                {say.messages}
                <SiteBadge count={3} label={say.count(3)} />
              </SiteNavigationDrawerItem>
            </SiteNavigationDrawerRow>
          </SiteNavigationDrawer>
        </Preview>
      </Part>
      <Part name="LoadingIndicator" m3="md.comp.loading-indicator" use={say.loadingIndicator}>
        <Preview>
          <div className="mo-editor-comm-examples">
            <Example name={say.alone}>
              <SiteLoadingIndicator label={say.loading} />
            </Example>
            <Example name={say.contained}>
              <SiteLoadingIndicator label={say.loading} contained />
            </Example>
          </div>
        </Preview>
      </Part>
      <Part name="SkeletonLoader" m3="none" use={say.skeletonLoader}>
        <Preview>
          <SkeletonExample />
        </Preview>
      </Part>
      <Part name="LinearProgressIndicator" m3="md.comp.progress-indicator.linear" use={say.linearProgressIndicator}>
        <Preview>
          <div className="mo-editor-comm-progress">
            {[0, 0.4, 1].map((v) => (
              <Example key={v} name={say.percent(v)}>
                <SiteLinearProgressIndicator value={v} label={say.uploading} />
              </Example>
            ))}
            <Example name={say.indeterminate}>
              <SiteLinearProgressIndicator label={say.uploading} />
            </Example>
            <Example name={say.thick}>
              <SiteLinearProgressIndicator value={0.4} label={say.uploading} thick />
            </Example>
            {[0, 0.4, 1].map((v) => (
              <Example key={v} name={`${say.shapes.wavy}: ${say.percent(v)}`}>
                <SiteLinearProgressIndicator value={v} label={say.uploading} shape="wavy" />
              </Example>
            ))}
            <Example name={`${say.shapes.wavy}: ${say.indeterminate}`}>
              <SiteLinearProgressIndicator label={say.uploading} shape="wavy" />
            </Example>
            <Example name={`${say.shapes.wavy}, ${say.thick.toLowerCase()}: ${say.percent(0.6)}`}>
              <SiteLinearProgressIndicator value={0.6} label={say.uploading} shape="wavy" thick />
            </Example>
            <Example name={`${say.shapes.wavy}, ${say.thick.toLowerCase()}: ${say.indeterminate}`}>
              <SiteLinearProgressIndicator label={say.uploading} shape="wavy" thick />
            </Example>
          </div>
        </Preview>
      </Part>
      <Part name="CircularProgressIndicator" m3="md.comp.progress-indicator.circular" use={say.circularProgressIndicator}>
        <Preview>
          <div className="mo-editor-comm-examples">
            {[0, 0.4, 0.85].map((v) => (
              <Example key={v} name={say.percent(v)}>
                <SiteCircularProgressIndicator value={v} label={say.uploading} />
              </Example>
            ))}
            <Example name={say.indeterminate}>
              <SiteCircularProgressIndicator label={say.uploading} />
            </Example>
            <Example name={say.thick}>
              <SiteCircularProgressIndicator value={0.4} label={say.uploading} thick />
            </Example>
            <Example name={`${say.thick}: ${say.indeterminate}`}>
              <SiteCircularProgressIndicator label={say.uploading} thick />
            </Example>
          </div>
          <div className="mo-editor-comm-examples" role="group" aria-label={say.shapes.wavy}>
            {[0, 0.4, 0.85].map((v) => (
              <Example key={v} name={`${say.shapes.wavy}: ${say.percent(v)}`}>
                <SiteCircularProgressIndicator value={v} label={say.uploading} shape="wavy" />
              </Example>
            ))}
            <Example name={`${say.shapes.wavy}: ${say.indeterminate}`}>
              <SiteCircularProgressIndicator label={say.uploading} shape="wavy" />
            </Example>
            <Example name={`${say.shapes.wavy}, ${say.thick.toLowerCase()}`}>
              <SiteCircularProgressIndicator value={0.6} label={say.uploading} shape="wavy" thick />
            </Example>
            <Example name={`${say.shapes.wavy}, ${say.thick.toLowerCase()}: ${say.indeterminate}`}>
              <SiteCircularProgressIndicator label={say.uploading} shape="wavy" thick />
            </Example>
          </div>
        </Preview>
      </Part>
      <Part name="Snackbar" m3="md.comp.snackbar" use={say.snackbar}>
        <Preview>
          <div className="mo-editor-comm-snackbars">
            <Group label={eg(1)} flat>
              <SiteSnackbar text={say.sent} />
            </Group>
            <Group label={eg(2)} flat>
              <SiteSnackbar text={say.booked} />
            </Group>
            <Group label={eg(3)} flat>
              <SiteSnackbar text={say.sent} action={{ label: say.undo }} />
            </Group>
            <Group label={eg(4)} flat>
              <SiteSnackbar text={say.sent} closeLabel={say.close} />
            </Group>
            <Group label={eg(5)} flat>
              <SiteSnackbar text={say.booked} action={{ label: say.undo }} closeLabel={say.close} />
            </Group>
            <Group label={eg(6)} flat>
              <SiteSnackbar text={say.booked} action={{ label: say.seeBooking }} longerAction closeLabel={say.close} />
            </Group>
            <Group label={eg(7)} flat>
              <SiteSnackbar text={say.preview} links={say.links.map((text) => ({ text, href: '' }))} />
            </Group>
          </div>
        </Preview>
      </Part>
      <Part name="Tooltip" m3="md.comp.plain-tooltip" use={say.tooltip}>
        <Preview>
          <div className="mo-editor-comm-tooltips">
            <div className="mo-editor-comm-tooltip-plain">
              <SiteTooltip text={say.call} open>
                <SiteIconButton icon="call" label={say.call} />
              </SiteTooltip>
            </div>
            <div className="mo-editor-comm-tooltip-rich" {...named(eg(2))}>
              <SiteTooltip subhead={say.cancelHeading} supportingText={say.cancelText} open>
                <SiteIconButton icon="info" label={say.cancelHeading} />
              </SiteTooltip>
            </div>
            <div className="mo-editor-comm-tooltip-action" {...named(eg(3))}>
              <SiteTooltip subhead={say.cancelHeading} supportingText={say.cancelText} action={{ label: say.readMore, href: '' }} open>
                <SiteButton kind="outlined">{say.cancelHeading}</SiteButton>
              </SiteTooltip>
            </div>
            <div className="mo-editor-comm-tooltip-plain" {...named(eg(4))}>
              <SiteTooltip text={say.call}>
                <SiteIconButton icon="call" label={say.call} />
              </SiteTooltip>
            </div>
            <div className="mo-editor-comm-tooltip-plain" {...named(eg(5))}>
              <SiteTooltip text={say.readMore}>
                <SiteIconButton icon="info" label={say.readMore} />
              </SiteTooltip>
            </div>
            <div className="mo-editor-comm-tooltip-rich" {...named(eg(6))}>
              <SiteTooltip subhead={say.cancelHeading} supportingText={say.cancelText} action={{ label: say.readMore, href: '' }}>
                <SiteButton kind="outlined">{say.cancelHeading}</SiteButton>
              </SiteTooltip>
            </div>
          </div>
        </Preview>
      </Part>
    </>
  );
}

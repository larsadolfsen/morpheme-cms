import { useState } from 'react';
import {
  SiteBadge,
  SiteBanner,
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
import { Example, named, Part } from '../../components/PartsShown';
import { Preview } from '../../components/Preview';
import { t } from '../../../i18n';

const say = t.parts.screens.communication;
const eg = t.parts.screens.example;

function SkeletonExample() {
  const [loading, setLoading] = useState(true);
  return (
    <>
      <div className="mo-row">
        <SiteButton kind="outlined" onClick={() => setLoading(!loading)}>
          {loading ? say.showLoaded : say.showLoading}
        </SiteButton>
      </div>
      <div className="mo-grid mo-grid-2">
        <Example shown label={say.listRow}>
          <SkeletonRegion
            loading={loading}
            skeleton={
              <div className="mo-list__item-container mo-list__item-two-line">
                <SkeletonLoader shape="circle" />
                <div className="mo-fill">
                  <SkeletonLoader shape="text" width="60%" height="var(--mo-sys-typescale-body-large-line-height)" />
                  <SkeletonLoader shape="text" width="40%" height="var(--mo-sys-typescale-body-medium-line-height)" />
                </div>
              </div>
            }
          >
            <SiteListItem leadingAvatar={say.rowTitle.slice(0, 1)} headline={say.rowTitle} supporting={say.rowText} />
          </SkeletonRegion>
        </Example>
        <Example shown label={say.block}>
          <SkeletonRegion
            loading={loading}
            skeleton={
              <SkeletonLoader
                shape="rectangle"
                height="calc(var(--mo-sys-typescale-title-large-line-height) + 2 * (var(--mo-ref-space-200) + var(--mo-comp-outlined-card-outline-width, 1px)))"
              />
            }
          >
            <SiteCard kind="filled" headline={say.loadedContent} />
          </SkeletonRegion>
        </Example>
      </div>
    </>
  );
}

export default function CommunicationParts() {
  return (
    <>
      <Part name="Badge" m3="md.comp.badge" use={say.badge}>
        <Preview>
          <div className="mo-stack">
            <div className="mo-grid mo-grid-4">
              <Example shown label={say.dot}>
                <SiteBadge label={say.new}>
                  <Svg name="mail" size={24} />
                </SiteBadge>
              </Example>
              <Example shown label={say.number}>
                <SiteBadge count={3} label={say.count(3)}>
                  <Svg name="mail" size={24} />
                </SiteBadge>
              </Example>
              <Example shown label={say.many}>
                <SiteBadge count={1200} label={say.count(1200)}>
                  <Svg name="mail" size={24} />
                </SiteBadge>
              </Example>
              <Example shown label={say.onIconButton}>
                <div className="mo-row">
                  <SiteBadge>
                    <SiteIconButton icon="mail" label={`${say.messages}, ${say.new}`} />
                  </SiteBadge>
                  <SiteBadge count={3}>
                    <SiteIconButton icon="mail" label={`${say.messages}, ${say.count(3)}`} />
                  </SiteBadge>
                </div>
              </Example>
              <Example shown label={say.statusTones}>
                <div className="mo-row">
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
          </div>
        </Preview>
      </Part>
      <Part name="LoadingIndicator" m3="md.comp.loading-indicator" use={say.loadingIndicator}>
        <Preview>
          <div className="mo-grid mo-grid-4">
            <Example shown label={say.alone}>
              <SiteLoadingIndicator label={say.loading} />
            </Example>
            <Example shown label={say.contained}>
              <SiteLoadingIndicator label={say.loading} contained />
            </Example>
          </div>
        </Preview>
      </Part>
      <Part name="SkeletonLoader" m3="none" use={say.skeletonLoader}>
        <Preview>
          <div className="mo-stack">
            <SkeletonExample />
          </div>
        </Preview>
      </Part>
      <Part name="LinearProgressIndicator" m3="md.comp.progress-indicator.linear" use={say.linearProgressIndicator}>
        <Preview>
          <div className="mo-stack">
            {[0, 0.4, 1].map((v) => (
              <Example key={v} shown label={say.percent(v)}>
                <SiteLinearProgressIndicator value={v} label={say.uploading} />
              </Example>
            ))}
            <Example shown label={say.indeterminate}>
              <SiteLinearProgressIndicator label={say.uploading} />
            </Example>
            <Example shown label={say.thick}>
              <SiteLinearProgressIndicator value={0.4} label={say.uploading} thick />
            </Example>
            {[0, 0.4, 1].map((v) => (
              <Example key={v} shown label={`${say.shapes.wavy}: ${say.percent(v)}`}>
                <SiteLinearProgressIndicator value={v} label={say.uploading} shape="wavy" />
              </Example>
            ))}
            <Example shown label={`${say.shapes.wavy}: ${say.indeterminate}`}>
              <SiteLinearProgressIndicator label={say.uploading} shape="wavy" />
            </Example>
            <Example shown label={`${say.shapes.wavy}, ${say.thick.toLowerCase()}: ${say.percent(0.6)}`}>
              <SiteLinearProgressIndicator value={0.6} label={say.uploading} shape="wavy" thick />
            </Example>
            <Example shown label={`${say.shapes.wavy}, ${say.thick.toLowerCase()}: ${say.indeterminate}`}>
              <SiteLinearProgressIndicator label={say.uploading} shape="wavy" thick />
            </Example>
          </div>
        </Preview>
      </Part>
      <Part name="CircularProgressIndicator" m3="md.comp.progress-indicator.circular" use={say.circularProgressIndicator}>
        <Preview>
          <div className="mo-stack">
            <div className="mo-grid mo-grid-4">
              {[0, 0.4, 0.85].map((v) => (
                <Example key={v} shown label={say.percent(v)}>
                  <SiteCircularProgressIndicator value={v} label={say.uploading} />
                </Example>
              ))}
              <Example shown label={say.indeterminate}>
                <SiteCircularProgressIndicator label={say.uploading} />
              </Example>
              <Example shown label={say.thick}>
                <SiteCircularProgressIndicator value={0.4} label={say.uploading} thick />
              </Example>
              <Example shown label={`${say.thick}: ${say.indeterminate}`}>
                <SiteCircularProgressIndicator label={say.uploading} thick />
              </Example>
            </div>
            <div className="mo-grid mo-grid-4" role="group" aria-label={say.shapes.wavy}>
              {[0, 0.4, 0.85].map((v) => (
                <Example key={v} shown label={`${say.shapes.wavy}: ${say.percent(v)}`}>
                  <SiteCircularProgressIndicator value={v} label={say.uploading} shape="wavy" />
                </Example>
              ))}
              <Example shown label={`${say.shapes.wavy}: ${say.indeterminate}`}>
                <SiteCircularProgressIndicator label={say.uploading} shape="wavy" />
              </Example>
              <Example shown label={`${say.shapes.wavy}, ${say.thick.toLowerCase()}`}>
                <SiteCircularProgressIndicator value={0.6} label={say.uploading} shape="wavy" thick />
              </Example>
              <Example shown label={`${say.shapes.wavy}, ${say.thick.toLowerCase()}: ${say.indeterminate}`}>
                <SiteCircularProgressIndicator label={say.uploading} shape="wavy" thick />
              </Example>
            </div>
          </div>
        </Preview>
      </Part>
      <Part name="Snackbar" m3="md.comp.snackbar" use={say.snackbar}>
        <Preview>
          <div className="mo-row mo-row-wrap">
            <Example label={eg(1)} flat>
              <SiteSnackbar text={say.sent} />
            </Example>
            <Example label={eg(2)} flat>
              <SiteSnackbar text={say.booked} />
            </Example>
            <Example label={eg(3)} flat>
              <SiteSnackbar text={say.sent} action={{ label: say.undo }} />
            </Example>
            <Example label={eg(4)} flat>
              <SiteSnackbar text={say.sent} closeLabel={say.close} />
            </Example>
            <Example label={eg(5)} flat>
              <SiteSnackbar text={say.booked} action={{ label: say.undo }} closeLabel={say.close} />
            </Example>
            <Example label={eg(6)} flat>
              <SiteSnackbar text={say.booked} action={{ label: say.seeBooking }} longerAction closeLabel={say.close} />
            </Example>
            <Example label={eg(7)} flat>
              <SiteSnackbar text={say.preview} links={say.links.map((text) => ({ text, href: '' }))} />
            </Example>
          </div>
        </Preview>
      </Part>
      <Part name="Banner" m3="none" use={say.banner}>
        <Preview>
          <div className="mo-stack">
            <Example label={eg(1)} flat>
              <SiteBanner text={say.closedText} label={say.notice} closeLabel={say.close} />
            </Example>
            <Example label={eg(2)} flat>
              <SiteBanner text={say.closedText} label={say.notice} closeLabel={say.close}>
                <SiteButton kind="text">{say.seeHours}</SiteButton>
              </SiteBanner>
            </Example>
            <Example label={eg(3)} flat>
              <SiteBanner text={say.closedText} label={say.notice} closeLabel={say.close} containerColor="surface-container">
                <SiteButton kind="text">{say.seeHours}</SiteButton>
              </SiteBanner>
            </Example>
          </div>
        </Preview>
      </Part>
      <Part name="Tooltip" m3="md.comp.plain-tooltip" use={say.tooltip}>
        <Preview>
          <div className="mo-stack">
            <div>
              <SiteTooltip text={say.call} open>
                <SiteIconButton icon="call" label={say.call} />
              </SiteTooltip>
            </div>
            <div {...named(eg(2))}>
              <SiteTooltip subhead={say.cancelHeading} supportingText={say.cancelText} open>
                <SiteIconButton icon="info" label={say.cancelHeading} />
              </SiteTooltip>
            </div>
            <div {...named(eg(3))}>
              <SiteTooltip subhead={say.cancelHeading} supportingText={say.cancelText} action={{ label: say.readMore, href: '' }} open>
                <SiteButton kind="outlined">{say.cancelHeading}</SiteButton>
              </SiteTooltip>
            </div>
            <div {...named(eg(4))}>
              <SiteTooltip text={say.call}>
                <SiteIconButton icon="call" label={say.call} />
              </SiteTooltip>
            </div>
            <div {...named(eg(5))}>
              <SiteTooltip text={say.readMore}>
                <SiteIconButton icon="info" label={say.readMore} />
              </SiteTooltip>
            </div>
            <div {...named(eg(6))}>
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

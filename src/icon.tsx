import { cloneElement, isValidElement, useEffect, useState, type ComponentType, type ReactElement, type SVGProps } from 'react';
import { materialName, materialNames, replacedName, resolveIcon } from '../lib/materialIcon.mjs';
import { iconReplacements, themeIcons } from 'virtual:theme-icons';
import { brandOf, type BRANDS } from '../lib/brandLogos.mjs';
import { svgParts } from '../lib/svg.mjs';
import ssrMaterial from 'virtual:material-symbols-ssr';
import moreVertFile from '@material-symbols/svg-400/outlined/more_vert.svg?raw';
import closeFile from '@material-symbols/svg-400/outlined/close.svg?raw';
import bodyA1File from './icons/body-a1.svg?raw';
import bodyA2File from './icons/body-a2.svg?raw';
import bodyA3File from './icons/body-a3.svg?raw';
import addBlockFile from './icons/add-block.svg?raw';
import blockSettingsFile from './icons/block-settings.svg?raw';
import matchCaseFile from '@material-symbols/svg-400/outlined/match_case.svg?raw';
import helpFile from '@material-symbols/svg-400/outlined/help.svg?raw';
import facebookBrand from '../site/brand/facebook.svg?raw';
import xBrand from '../site/brand/x.svg?raw';
import linkedinBrand from '../site/brand/linkedin.svg?raw';
import pinterestBrand from '../site/brand/pinterest.svg?raw';
import githubBrand from '../site/brand/github.svg?raw';
import googleBrand from '../site/brand/google.svg?raw';

export type IconWeight = 'thin' | 'light' | 'regular' | 'bold' | 'fill' | 'duotone';

const BRAND_FILES: Record<(typeof BRANDS)[number], string> = {
  facebook: facebookBrand,
  x: xBrand,
  linkedin: linkedinBrand,
  pinterest: pinterestBrand,
  github: githubBrand,
  google: googleBrand,
};

const MATERIAL = '/node_modules/@material-symbols/svg-400/outlined/';
const MATERIAL_VIEWBOX = '0 -960 960 960';
let materialSet: Record<string, string> | undefined = import.meta.env.SSR ? ssrMaterial : undefined;
let materialLoading: Promise<void> | undefined;
const loadMaterial = () =>
  (materialLoading ??= import.meta.env.SSR
    ? Promise.resolve()
    : import('./materialIcons').then((m) => {
        materialSet = m.materialIcons;
      }));
const materialLookup = () => (materialSet ? (key: string) => materialSet?.[`${MATERIAL}${key}.svg`] : undefined);
export function useAllIconNames(wanted: boolean): string[] | undefined {
  const build = () => (materialSet ? materialNames(Object.keys(materialSet)) : undefined);
  const [names, setNames] = useState<string[] | undefined>(build);
  useEffect(() => {
    if (!wanted || names) return;
    loadMaterial().then(() => setNames(build()));
  }, [wanted, names]);
  return names;
}

function useMaterialLoaded(wanted: boolean) {
  const [again, redraw] = useState(0);
  useEffect(() => {
    if (wanted && !materialSet) loadMaterial().then(() => redraw((n) => n + 1));
  }, [wanted, again]);
}

const FILLED = new Set(
  'web,apartment,workspace_premium,trending_up,forum,mail,description,folder,favorite,checklist,search,campaign,newspaper,brush,play_arrow,extension,verified_user,splitscreen,grid_view,storefront,sell,toggle_on,delete,person,build'.split(
    ',',
  ),
);

export const MISSING = 'help';

export function iconFile(name: string, weight?: 'fill'): string | undefined {
  return weight ? themeIcons[`${name}-fill`] : themeIcons[name];
}

const drawnName = (name: string) => replacedName(name, iconReplacements);

export const drawsFilled = (name: string) => {
  const drawn = drawnName(name);
  return FILLED.has(drawn) || !!iconFile(drawn, 'fill');
};

export function Svg({
  name,
  size = 20,
  weight,
  className,
  label,
  iconColor,
}: {
  name: string;
  size?: number;
  weight?: 'fill';
  className?: string;
  label?: string;
  iconColor?: string;
}) {
  const brand = brandOf(name);
  const drawn = drawnName(name);
  const found = brand ? { file: BRAND_FILES[brand] } : resolveIcon(drawn, weight, { list: iconFile, material: materialLookup() });
  useMaterialLoaded(!!found.pending);
  return (
    <Drawn
      file={found.file}
      fallback={found.fallback}
      pending={found.pending}
      missing={found.file || found.pending ? undefined : drawn}
      weight={weight}
      size={size}
      className={className}
      label={label}
      iconColor={iconColor}
    />
  );
}

export function AnyIcon({ name, size = 20 }: { name: string; size?: number }) {
  const brand = brandOf(name);
  const drawn = drawnName(name);
  const [found, setFound] = useState<{ file: string | null; fallback?: boolean } | undefined>(() => {
    if (brand) return { file: BRAND_FILES[brand] };
    const file = iconFile(drawn);
    return file ? { file } : undefined;
  });
  useEffect(() => {
    if (brand) return setFound({ file: BRAND_FILES[brand] });
    const own = iconFile(drawn);
    if (own) return setFound({ file: own });
    setFound(undefined);
    let on = true;
    (async () => {
      if (materialName(drawn)) await loadMaterial();
      const backup = resolveIcon(drawn, undefined, { list: () => undefined, material: materialLookup() });
      if (on) setFound(backup.file ? { file: backup.file, fallback: true } : { file: null });
    })();
    return () => {
      on = false;
    };
  }, [drawn, brand]);
  if (found === undefined) return null;
  return (
    <Drawn
      file={found.file ?? undefined}
      fallback={found.fallback ? drawn : undefined}
      missing={found.file ? undefined : drawn}
      size={size}
    />
  );
}

export function SvgFile({ file, size = 20 }: { file: string; size?: number }) {
  return <Drawn file={file} size={size} />;
}

function Drawn({
  file,
  fallback,
  pending,
  missing,
  weight,
  size,
  className,
  label,
  iconColor,
}: {
  file: string | undefined;
  fallback?: string;
  pending?: boolean;
  missing?: string;
  weight?: 'fill';
  size: number;
  className?: string;
  label?: string;
  iconColor?: string;
}) {
  const parts = svgParts(file);
  const shown = pending ? { viewBox: MATERIAL_VIEWBOX, inner: '' } : (parts ?? svgParts(helpFile));
  if (!shown) return null;
  return (
    <svg
      width={size}
      height={size}
      fill="currentColor"
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
      {...(parts || pending ? {} : { 'data-icon-missing': missing ?? '', 'data-icon-weight': weight })}
      {...(parts && fallback !== undefined ? { 'data-icon-fallback': fallback } : {})}
      {...(iconColor ? { 'data-icon-color': iconColor } : {})}
      suppressHydrationWarning={pending}
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      viewBox={shown.viewBox}
      dangerouslySetInnerHTML={{ __html: shown.inner }}
    />
  );
}

export type IconRef = string | ReactElement<{ size?: number; className?: string }>;

export function Glyph({ icon, size = 20, className }: { icon: IconRef; size?: number; className?: string }) {
  if (typeof icon === 'string') return <Svg name={icon} size={size} className={className} />;
  return isValidElement(icon)
    ? cloneElement(icon, { size, className: [icon.props.className, className].filter(Boolean).join(' ') || undefined })
    : null;
}

export const MoreVertIcon = (({ size = 20, className }: { size?: number | string; className?: string }) => {
  const parts = svgParts(moreVertFile);
  return (
    <svg
      width={size}
      height={size}
      fill="currentColor"
      aria-hidden="true"
      data-icon="more_vert"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      viewBox={parts?.viewBox ?? MATERIAL_VIEWBOX}
      dangerouslySetInnerHTML={{ __html: parts?.inner ?? '' }}
    />
  );
}) as unknown as IconComponent;

export const PreviewIcon = (({ size = 20, className }: { size?: number | string; className?: string }) => (
  <Svg name="devices" size={Number(size)} className={className} />
)) as unknown as IconComponent;
export const ViewOnSiteIcon = (({ size = 20, className }: { size?: number | string; className?: string }) => (
  <Svg name="open_in_new" size={Number(size)} className={className} />
)) as unknown as IconComponent;

export const CloseIcon = (({ size = 20, className }: { size?: number | string; className?: string }) => {
  const parts = svgParts(closeFile);
  return (
    <svg
      width={size}
      height={size}
      fill="currentColor"
      aria-hidden="true"
      data-icon="close"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      viewBox={parts?.viewBox ?? MATERIAL_VIEWBOX}
      dangerouslySetInnerHTML={{ __html: parts?.inner ?? '' }}
    />
  );
}) as unknown as IconComponent;

export const AaIcon = (({ size = 20, className }: { size?: number | string; className?: string }) => {
  const parts = svgParts(matchCaseFile);
  return (
    <svg
      width={size}
      height={size}
      fill="currentColor"
      aria-hidden="true"
      data-icon="match_case"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      viewBox={parts?.viewBox ?? MATERIAL_VIEWBOX}
      dangerouslySetInnerHTML={{ __html: parts?.inner ?? '' }}
    />
  );
}) as unknown as IconComponent;

const bodyA = (file: string, name: string) =>
  (({ size = 20, className }: { size?: number | string; className?: string }) => {
    const parts = svgParts(file);
    return (
      <svg
        width={size}
        height={size}
        fill="currentColor"
        aria-hidden="true"
        data-icon={name}
        className={className}
        xmlns="http://www.w3.org/2000/svg"
        viewBox={parts?.viewBox ?? MATERIAL_VIEWBOX}
        dangerouslySetInnerHTML={{ __html: parts?.inner ?? '' }}
      />
    );
  }) as unknown as IconComponent;
export const BodyA1Icon = bodyA(bodyA1File, 'body_a1');
export const BodyA2Icon = bodyA(bodyA2File, 'body_a2');
export const BodyA3Icon = bodyA(bodyA3File, 'body_a3');

export const AddBlockIcon = bodyA(addBlockFile, 'add_block');
export const BlockSettingsIcon = bodyA(blockSettingsFile, 'block_settings');

export type IconComponent = ComponentType<SVGProps<SVGSVGElement> & { size?: number | string; weight?: IconWeight }>;

const made = new Map<string, IconComponent>();
export function materialIcon(name: string, fill?: 'fill'): IconComponent {
  const key = `${name}:${fill ?? ''}`;
  let component = made.get(key);
  if (!component) {
    component = (({ size = 20, className, weight }: { size?: number | string; className?: string; weight?: IconWeight }) => (
      <Svg name={name} size={Number(size)} className={className} weight={weight === 'fill' ? 'fill' : fill} />
    )) as IconComponent;
    made.set(key, component);
  }
  return component;
}

export const brandIcon = (brand: (typeof BRANDS)[number]): IconComponent => materialIcon(`${brand}-logo`);

export const Icon = Svg;

export const iconNames = [
  'workspace_premium',
  'favorite',
  'volunteer_activism',
  'groups',
  'group',
  'school',
  'handshake',
  'menu_book',
  'auto_stories',
  'military_tech',
  'forum',
  'spa',
  'eco',
  'lightbulb',
  'train',
  'directions_bus',
  'pedal_bike',
  'directions_car',
  'door_open',
  'videocam',
  'support',
  'call',
  'schedule',
  'location_on',
  'coffee',
  'accessible',
  'info',
  'mail',
  'code',
  'data_object',
] as const;

export const iconOptions = (names: Record<(typeof iconNames)[number], string>) =>
  iconNames.map((value) => ({ label: names[value], value }));

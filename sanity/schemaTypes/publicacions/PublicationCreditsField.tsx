import { type StringFieldProps, useFormValue } from 'sanity';

export function PublicationCreditsField(props: StringFieldProps) {
  const type = useFormValue(['type']);
  const title = type === 'video'
    ? 'Direcció o canal'
    : type === 'music'
      ? 'Intèrpret o autoria'
      : props.title;

  return props.renderDefault({ ...props, title });
}

import { thumbnail } from './thumbnail.ts';

const content = `<img data-src="placeholder" src='first.jpg'><img src="second.jpg">`;

Deno.test('enclosure overrides header and all body images', () => {
  if (thumbnail({ '@_url': 'cover.jpg' }, content) !== 'cover.jpg') throw Error('Expected cover');
});
Deno.test('missing enclosure uses first content image', () => {
  if (thumbnail(undefined, content) !== 'first.jpg') throw Error('Expected first image');
});
Deno.test('no images returns null', () => {
  if (thumbnail(undefined, '<p>Text</p>') !== null) throw Error('Expected no image');
});
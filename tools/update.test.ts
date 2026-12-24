import { describe, expect, test } from 'bun:test'
import { next, proposed } from './update.ts'

describe('next: the release to move to', () => {
	test('the newest stable release of the current major', () => {
		expect(next('1.73.0', ['1.72.0', '1.73.0', '1.74.0', '1.75.1', '1.76.0-rc.1'], '1.75.1')).toBe(
			'1.75.1'
		)
	})

	test('nothing when already on the latest', () => {
		expect(next('1.73.0', ['1.72.0', '1.73.0'], '1.73.0')).toBeUndefined()
	})

	test('the last release of the current major before any of the next', () => {
		expect(next('1.73.0', ['1.73.0', '1.80.0', '2.0.0', '2.3.0'], '2.3.0')).toBe('1.80.0')
	})

	test('the newest of the next major once on the last of the current', () => {
		expect(next('1.80.0', ['1.80.0', '2.0.0', '2.3.0', '3.1.0'], '3.1.0')).toBe('2.3.0')
	})

	test("nothing past npm's latest tag", () => {
		expect(next('1.73.0', ['1.73.0', '1.74.0'], '1.73.0')).toBeUndefined()
	})

	test('0.x releases count as one major', () => {
		expect(next('0.13.0', ['0.13.0', '0.14.0', '0.15.2'], '0.15.2')).toBe('0.15.2')
	})
})

describe('proposed: whether an open pull request already has the update', () => {
	const open = {
		version: '0.5.0',
		devDependencies: { 'lucide-static': '1.97.0', '@lucide/lab': '0.25.0', oxlint: '1.90.0' }
	}

	test('the same version and releases', () => {
		expect(proposed(open, '0.5.0', { 'lucide-static': '1.97.0', '@lucide/lab': '0.25.0' })).toBe(
			true
		)
	})

	test('not when either package has a newer release', () => {
		expect(proposed(open, '0.5.0', { 'lucide-static': '1.98.0', '@lucide/lab': '0.25.0' })).toBe(
			false
		)
		expect(proposed(open, '0.5.0', { 'lucide-static': '1.97.0', '@lucide/lab': '0.26.0' })).toBe(
			false
		)
	})

	test('not when its version has since been tagged, so the update needs the next', () => {
		expect(proposed(open, '0.6.0', { 'lucide-static': '1.97.0', '@lucide/lab': '0.25.0' })).toBe(
			false
		)
	})
})

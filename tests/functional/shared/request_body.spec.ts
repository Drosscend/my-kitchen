import { mkdtemp, readdir, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from '@japa/runner'

test.group('Request body', () => {
  test('writes no file of an anonymous multipart request to disk', async ({
    client,
    assert,
    cleanup,
  }) => {
    const uploads = await mkdtemp(join(tmpdir(), 'my-kitchen-uploads-'))
    const variables = ['TMPDIR', 'TMP', 'TEMP'] as const
    const previous = variables.map((name) => process.env[name])
    variables.forEach((name) => (process.env[name] = uploads))
    cleanup(async () => {
      variables.forEach((name, index) => {
        if (previous[index] === undefined) {
          delete process.env[name]
        } else {
          process.env[name] = previous[index]
        }
      })
      await rm(uploads, { recursive: true })
    })

    await client.post('/login').file('photo', Buffer.alloc(1024), { filename: 'photo.jpg' })

    assert.deepEqual(await readdir(uploads), [])
  })
})

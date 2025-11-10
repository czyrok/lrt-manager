import { join, sep as currentSep } from 'path'
import { sep as posixSep } from 'path/posix'

export class HelperPath {
	public static join(...values: Array<string>) {
		let path: string = join(...values)

		path = path.split(currentSep).join(posixSep)

		return path
	}
}

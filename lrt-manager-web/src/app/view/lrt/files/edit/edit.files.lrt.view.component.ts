import { Component, OnDestroy, OnInit, inject } from '@angular/core'
import { ActivatedRoute, ParamMap, Router } from '@angular/router'
import { Observable, Subject, first, map, switchMap } from 'rxjs'
import { LrtFileDefinitionWithoutClientLrtContextProcessing } from 'src/app/processing/context/lrt/lrt-file-definition-without-client.lrt.context.processing'
import { LrtFileWithoutRegExpLrtContextProcessing } from 'src/app/processing/context/lrt/lrt-file-without-regexp.lrt.context.processing'
import {
	XmlContentXmlContextProcessing,
	xmlContentXmlContextProcessingSchema,
} from 'src/app/processing/context/xml/xml-content.xml.context.processing'
import {
	IdOnlyTokenSequenceProcessing,
	idOnlyTokenSequenceProcessingSchema,
} from 'src/app/processing/sequence/token/id-only.token.sequence.processing'
import { SocketIoSharedService } from 'src/app/shared/socket-io/socket-io.shared.service'
import { SocketLink } from 'src/app/socket-link/socket-link'

@Component({
	selector: 'app-view-lrt-files-edit',
	templateUrl: './edit.files.lrt.view.component.html',
	styleUrls: ['./edit.files.lrt.view.component.scss'],
})
export class EditFilesLrtViewComponent implements OnInit, OnDestroy {
	router: Router = inject(Router)
	activatedRoute: ActivatedRoute = inject(ActivatedRoute)
	socketIoSharedService: SocketIoSharedService = inject(SocketIoSharedService)

	destroyObservable: Subject<void> = new Subject()

	lrtFilesOneSocketLinkObservable!: Observable<SocketLink>
	xmlContentObservable!: Observable<XmlContentXmlContextProcessing>
	lrtFileObservable: Observable<LrtFileWithoutRegExpLrtContextProcessing> =
		this.activatedRoute.paramMap.pipe(
			map((paramMap: ParamMap) => {
				// TODO: à changer
				if (!paramMap.has('file_name'))
					throw new Error('"file_name" param doesn\'t exist')

				return {
					filePath: paramMap.get('file_name') ?? '',
				}
			})
		)

	warningMessage: string = `Attention l'édition d'un fichier LRT écrasera les modifications faites en ce moment même ! Vérifier qu'il n'y a aucun traitement en cours qui modifie ce fichier.`
	codeContent: string = ''
	idEdited: boolean = false

	ngOnInit(): void {
		this.lrtFileObservable.subscribe(
			(lrtFile: LrtFileWithoutRegExpLrtContextProcessing) => {
				this.lrtFilesOneSocketLinkObservable =
					this.socketIoSharedService.getSocketLink(
						`/lrt/files/${lrtFile.filePath}`
					)

				this.lrtFilesOneSocketLinkObservable
					.pipe(
						switchMap((link: SocketLink) => {
							return link.receive<XmlContentXmlContextProcessing>(
								{
									event: 'get-lrt-file-content',
									destroyObservable: this.destroyObservable,
									disconnectWhenDestruction: true,
									zodValidationSchema:
										xmlContentXmlContextProcessingSchema,
									autoEmit: true,
								}
							)
						}),
						first()
					)
					.subscribe((xmlContent: XmlContentXmlContextProcessing) => {
						this.codeContent = xmlContent.xmlContent
					})
			}
		)
	}

	ngOnDestroy(): void {
		this.destroyObservable.next()
		this.destroyObservable.complete()
	}

	onEditEvent(): void {
		if (this.idEdited) return

		this.idEdited = true

		this.lrtFileObservable.subscribe(
			(lrtFile: LrtFileWithoutRegExpLrtContextProcessing) => {
				const lrtFileDefinition: LrtFileDefinitionWithoutClientLrtContextProcessing =
					{
						filePath: lrtFile.filePath,
						xmlContent: this.codeContent,
					}

				this.lrtFilesOneSocketLinkObservable
					.pipe(
						switchMap((link: SocketLink) => {
							return link.receive<IdOnlyTokenSequenceProcessing>({
								event: 'edit-lrt-file-content',
								destroyObservable: this.destroyObservable,
								disconnectWhenDestruction: true,
								zodValidationSchema:
									idOnlyTokenSequenceProcessingSchema,
								autoEmit: true,
								autoEmitValue: lrtFileDefinition,
							})
						}),
						first()
					)
					.subscribe(
						(sequenceToken: IdOnlyTokenSequenceProcessing) => {
							this.router.navigate([
								'/',
								'lrt',
								'processings',
								sequenceToken.tokenId,
								'status',
							])
						}
					)
			}
		)
	}
}

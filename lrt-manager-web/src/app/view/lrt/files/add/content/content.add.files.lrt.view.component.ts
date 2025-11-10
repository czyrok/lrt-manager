import { Component, OnDestroy, OnInit, inject } from '@angular/core'
import { ActivatedRoute, ParamMap, Router } from '@angular/router'
import { Observable, Subject, combineLatest, first, map, switchMap } from 'rxjs'
import { ClientTrigramClientContextProcessing } from 'src/app/processing/context/client/client-trigram.client.context.processing'
import { FilePathFsContextProcessing } from 'src/app/processing/context/fs/file-path.fs.context.processing'
import { LrtFileDefinitionLrtContextProcessing } from 'src/app/processing/context/lrt/lrt-file-definition.lrt.context.processing'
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
	selector: 'app-view-lrt-files-add-content',
	templateUrl: './content.add.files.lrt.view.component.html',
	styleUrls: ['./content.add.files.lrt.view.component.scss'],
})
export class ContentAddFilesLrtViewComponent implements OnInit, OnDestroy {
	router: Router = inject(Router)
	activatedRoute: ActivatedRoute = inject(ActivatedRoute)
	socketIoSharedService: SocketIoSharedService = inject(SocketIoSharedService)

	destroyObservable: Subject<void> = new Subject()

	clientTrigramObservable: Observable<ClientTrigramClientContextProcessing> =
		this.activatedRoute.queryParamMap.pipe(
			map((queryParamMap: ParamMap) => {
				// TODO: à changer
				if (!queryParamMap.has('clientTrigram'))
					throw new Error(
						'"clientTrigram" query param doesn\'t exist'
					)

				return {
					clientTrigram: queryParamMap.get('clientTrigram') ?? '',
				}
			})
		)

	lrtFileObservable: Observable<LrtFileWithoutRegExpLrtContextProcessing> =
		this.activatedRoute.queryParamMap.pipe(
			map((queryParamMap: ParamMap) => {
				// TODO: à changer
				if (!queryParamMap.has('lrtFile'))
					throw new Error('"lrtFile" query param doesn\'t exist')

				return {
					filePath: queryParamMap.get('lrtFile') ?? '',
				}
			})
		)

	lrtFilesSocketLinkObservable: Observable<SocketLink> =
		this.socketIoSharedService.getSocketLink('/lrt/files')

	codeContent: string = ''
	isAdded: boolean = false

	ngOnInit(): void {
		this.lrtFileObservable.subscribe(
			(lrtFile: LrtFileWithoutRegExpLrtContextProcessing) => {
				this.lrtFilesSocketLinkObservable
					.pipe(
						switchMap((link: SocketLink) => {
							return link.receive<XmlContentXmlContextProcessing>(
								{
									event: 'get-lrt-file-template-content',
									destroyObservable: this.destroyObservable,
									disconnectWhenDestruction: true,
									zodValidationSchema:
										xmlContentXmlContextProcessingSchema,
									autoEmit: true,
									autoEmitValue: lrtFile,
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

	onCreateEvent(): void {
		if (this.isAdded) return

		this.isAdded = true

		combineLatest([
			this.clientTrigramObservable,
			this.lrtFileObservable,
		]).subscribe(
			([clientTrigram, lrtFile]: [
				ClientTrigramClientContextProcessing,
				LrtFileWithoutRegExpLrtContextProcessing
			]) => {
				const lrtFileDefinition: LrtFileDefinitionLrtContextProcessing =
					{
						clientTrigram: clientTrigram.clientTrigram,
						filePath: lrtFile.filePath,
						xmlContent: this.codeContent,
					}

				this.lrtFilesSocketLinkObservable
					.pipe(
						switchMap((link: SocketLink) => {
							return link.receive<IdOnlyTokenSequenceProcessing>({
								event: 'add-lrt-file',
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

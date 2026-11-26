Component({
 options: { virtualHost: true, styleIsolation: 'apply-shared' },
 relations: { '../timeline/index': { type: 'ancestor' } },
 properties: { status: { type: String, value: 'pending' }, time: String, dotColor: String },
 data: { last: true },
})

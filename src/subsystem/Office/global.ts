interface OfficeState {
    currentTaskId: string | null;
    currentFileId: string | null;
}
const infiniteOfficeState: OfficeState = {
    currentTaskId: null,
    currentFileId: null,
};
export const officeEditorStateManager = {
    getCurrentTaskId(): string | null {
        return infiniteOfficeState.currentTaskId;
    },
    setCurrentTaskId(taskId: string | null): void {
        infiniteOfficeState.currentTaskId = taskId;
    },
    getCurrentFileId(): string | null {
        return infiniteOfficeState.currentFileId;
    },
    setCurrentFileId(fileId: string | null): void {
        infiniteOfficeState.currentFileId = fileId;
    },
};
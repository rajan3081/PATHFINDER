export class PriorityQueue<T> {
    private values: { val: T; priority: number }[] = [];

    enqueue(val: T, priority: number) {
        this.values.push({ val, priority });
        this.bubbleUp();
    }

    dequeue(): { val: T; priority: number } | undefined {
        if (this.values.length === 0) return undefined;
        if (this.values.length === 1) return this.values.pop();

        const top = this.values[0];
        const bottom = this.values.pop();
        if (bottom) {
            this.values[0] = bottom;
            this.sinkDown();
        }
        return top;
    }

    private bubbleUp() {
        let index = this.values.length - 1;
        const element = this.values[index];
        while (index > 0) {
            let parentIndex = Math.floor((index - 1) / 2);
            let parent = this.values[parentIndex];
            if (element.priority >= parent.priority) break;
            this.values[parentIndex] = element;
            this.values[index] = parent;
            index = parentIndex;
        }
    }

    private sinkDown() {
        let index = 0;
        const length = this.values.length;
        const element = this.values[0];
        while (true) {
            let leftChildIndex = 2 * index + 1;
            let rightChildIndex = 2 * index + 2;
            let leftChild, rightChild;
            let swap = null;

            if (leftChildIndex < length) {
                leftChild = this.values[leftChildIndex];
                if (leftChild.priority < element.priority) {
                    swap = leftChildIndex;
                }
            }

            if (rightChildIndex < length) {
                rightChild = this.values[rightChildIndex];
                if (
                    (swap === null && rightChild.priority < element.priority) ||
                    (swap !== null && rightChild.priority < (leftChild as any).priority)
                ) {
                    swap = rightChildIndex;
                }
            }

            if (swap === null) break;
            this.values[index] = this.values[swap];
            this.values[swap] = element;
            index = swap;
        }
    }

    isEmpty() {
        return this.values.length === 0;
    }
}

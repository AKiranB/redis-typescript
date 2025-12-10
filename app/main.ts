import * as net from "net";

const formatRespString = (payload: string, type: string) => {
    return `${type}${payload}\r\n`;
};

const getTypeEquivalentForRespType = (char: string) => {
    switch (char) {
        case "+":
            return "simpleString" as const;
        case "-":
            return "error" as const;
        case ":":
            return "integer" as const;
        case "$":
            return "bulkString" as const;
        case "*":
            return "array" as const;
        default:
            return "unknown" as const;
    }
};

type RespTypeName = ReturnType<typeof getTypeEquivalentForRespType>;
export type RespValue = string | number | Buffer | null | RespValue[];

class Decoder {
    private decoders: Partial<Record<RespTypeName, (buf: Buffer) => RespValue>> = {};

    constructor() {
        this.decoders.array = this.array.bind(this);
        // add others later, e.g.
        // this.decoders.simpleString = this.simpleString.bind(this);
    }

    array(_buf: Buffer): any[] {
        return [];
    }

    decode(buf: Buffer) {
        const firstByte = buf[0];
        const typeChar = String.fromCharCode(firstByte);
        const type = getTypeEquivalentForRespType(typeChar);

        const decoderFunction = this.decoders[type];
        if (!decoderFunction) {
            throw new Error("Cannot find corresponding DecoderFunc");
        }

        const data = decoderFunction(buf);
        return data;
    }
}

// Uncomment the code below to pass the first stage
const server: net.Server = net.createServer((connection: net.Socket) => {
    connection.on("data", (data) => {});
});

server.listen(6379, "127.0.0.1");

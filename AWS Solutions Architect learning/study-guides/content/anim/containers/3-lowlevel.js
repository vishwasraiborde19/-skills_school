// Sources: OCI image-spec config.md (DiffID, ChainID, ImageID)
const low=(id,...b)=>{const m=window.GUIDE.modules.find(x=>x.id===id);if(!m)throw Error("no module "+id);m.blocks.push({h:"The low level, from the official documentation"},...b);};
low("images",anim("=Three numbers for the same layer: digest, DiffID, ChainID","How an image is identified",`
box t 0,0.2,3.2 Layer as tar | 48 MB | b
box z 0,2,3.2 Layer as tar.gz | 17 MB | v
box d 4.3,0.2,3.4 DiffID | | x
box g 4.3,2,3.4 Layer digest | | x
box c 8.8,0.2,3.1 Config file | | x
box m 8.8,2,3.1 Manifest | | x
note n 0,3.7,11.9 docker pull shows one number, docker inspect another one, and the folder on the disk a third. Which one is right? All of them | | x
# DiffID | SHA-256 of the <b>unpacked</b> tar file. It's in the image's config file.
>>> import gzip, hashlib
>>> sha = lambda b: "sha256:" + hashlib.sha256(b).hexdigest()
>>> layer = b"usr/bin/python3 ..." * 1000
>>> diff_id = sha(layer)
t>d | t
d>c | t
c: rootfs.diff_ids | t
n: | t | | It says: these are the files. How they were packed for the journey doesn't matter
# Digest | SHA-256 of the <b>packed</b> file, as it is in the registry. It's in the manifest.
>>> fast, small = gzip.compress(layer, 1, mtime=0), gzip.compress(layer, 9, mtime=0)
>>> sha(fast) == sha(small), sha(gzip.decompress(fast)) == sha(gzip.decompress(small)) == diff_id
~ (False, True)
z>g | v
g>m | v
m: layers[].digest, size | v
n: | v | | Same content, packed differently: two digests, but one DiffID. So the same layer can be downloaded twice
# ChainID | A layer alone doesn't say what's underneath. So each one is hashed together with everything below it.
>>> def chain(diff_ids):
...     result = diff_ids[0]
...     for d in diff_ids[1:]: result = sha((result + " " + d).encode())
...     return result
>>> a, b, c = (sha(x) for x in (b"debian", b"python", b"app"))
>>> chain([a, b, c]) == chain([b, a, c]), chain([a]) == a
~ (False, True)
d: ChainID = hash(below + " " + DiffID) | g
n: | g | | The runtime uses it to name the unpacked folders. Two images with the same three lowest layers share them on the disk
# Changed at the bottom | A new base image. The upper layers are the same, bit for bit, but each ChainID is a new one.
>>> x = sha(b"debian, patched")
>>> chain([x, b, c]) == chain([a, b, c])
~ False
d: DiffID of "app" as before | t
g: not downloaded again | t
c: new list, new image ID | g
n: | g | | Downloaded is only what has a new digest. Unpacked is everything from the changed layer upwards
# The image ID | It's simply the SHA-256 of the config file. And the digest behind the @ is that of the manifest.
c: SHA-256 = image ID | t
m: SHA-256 = name@sha256:… | t
$ docker image inspect python:3.13-slim --format '{{json .RootFS.Layers}}'
$ docker buildx imagetools inspect python:3.13-slim
n: | t | | For a deployment, use the digest of the manifest. A tag can point to something else tomorrow. With Docker's containerd store, the ID shown is a digest of the manifest as well
`));
ask("images","You rebuild an image without changing anything, only with a stronger compression. What changes?",["The DiffIDs","The layer digests and the manifest, but not the DiffIDs","The files in the container","Nothing at all"],1,"The DiffID is calculated from the unpacked tar, the digest from the packed one.");
terms("image",`DiffID: SHA-256 of a layer's unpacked tar file. Stands in the image's config file.
ChainID: A hash of a layer and all layers below it. Names the unpacked result.
Layer digest: SHA-256 of the packed layer, as it's stored in the registry.`);

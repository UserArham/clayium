(module
  (type $pair (struct (field mut i32) (field mut i32)))

  ;; Create a new pair struct on the GC heap
  (func $make_pair (param $a i32) (param $b i32) (result $pair)
    (struct.new $pair
      (local.get $a)
      (local.get $b)))

  ;; Read the first field of a pair
  (func $get_first (param $p $pair) (result i32)
    (struct.get $pair (local.get $p) 0))

  ;; Read the second field of a pair
  (func $get_second (param $p $pair) (result i32)
    (struct.get $pair (local.get $p) 1))

  ;; Mutate the first field of a pair
  (func $set_first (param $p $pair) (param $v i32)
    (struct.set $pair (local.get $p) 0 (local.get $v)))

  ;; Return the sum of both fields
  (func $sum (param $p $pair) (result i32)
    (i32.add
      (struct.get $pair (local.get $p) 0)
      (struct.get $pair (local.get $p) 1)))

  (export "make_pair" (func $make_pair))
  (export "get_first" (func $get_first))
  (export "get_second" (func $get_second))
  (export "set_first" (func $set_first))
  (export "sum" (func $sum))
)

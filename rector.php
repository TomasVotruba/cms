<?php

declare(strict_types=1);

use Rector\Config\RectorConfig;
use Rector\Php71\Rector\FuncCall\RemoveExtraParametersRector;
use Rector\Php74\Rector\Closure\ClosureToArrowFunctionRector;
use Rector\Php80\Rector\Catch_\RemoveUnusedVariableInCatchRector;
use Rector\Php80\Rector\Class_\ClassPropertyAssignToConstructorPromotionRector;
use Rector\Php80\Rector\Switch_\ChangeSwitchToMatchRector;

return RectorConfig::configure()
    ->withPaths([
        __DIR__ . '/lib',
        __DIR__ . '/src',
        __DIR__ . '/tests/functional',
        __DIR__ . '/tests/unit',
    ])
    ->withSkip([
        __DIR__ . '/src/icons/index.php',

        // somehow craft\web AssetManager refer with Yii parent AssetManager class
        // autoload may need to be bootstrapped to early load some child classes
        RemoveExtraParametersRector::class,

        // macro usage, make phpstan notice
        ClosureToArrowFunctionRector::class => [
            __DIR__ . '/src/base/ApplicationTrait.php',
        ],

        // promoted properties would lose their documented descriptions
        ClassPropertyAssignToConstructorPromotionRector::class,

        // the caught exception is used after the catch block
        RemoveUnusedVariableInCatchRector::class => [
            __DIR__ . '/src/helpers/DateTimeHelper.php',
        ],

        // @var type narrowing would be lost inside the match arm
        ChangeSwitchToMatchRector::class => [
            __DIR__ . '/src/elements/Entry.php',
        ],
    ])
    ->withPhpSets(php80: true);
